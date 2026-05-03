// src/app/api/grade-submission/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { getPistonLanguage } from '@/lib/utils';

type TestCase = {
  input: string;
  output: string;
};

type RoadmapItem = {
  topic_id: string;
  status: string;
  scheduled_for: string;
};

type QuestionWithTestCases = {
  id: string;
  question_type: 'theory' | 'coding';
  correct_answer: string;
  test_cases?: TestCase[] | null;
  languages?: { name: string; version: string } | null;
};

type TestQuestionJoin = {
  questions: QuestionWithTestCases[]; // array, not single
};

type TestData = {
  id: string;
  test_questions: TestQuestionJoin[];
};


// --- HELPER FUNCTION ---
async function checkAndAwardDailyGoal(supabase: SupabaseClient, user: User, completedTopicId: string) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toISOString().split('T')[0];

    // Get all topics scheduled for today OR unfinished topics from yesterday
    const { data: relevantRoadmapItems, error: goalError } = await supabase
      .from('user_roadmap_topics')
      .select('topic_id, status, scheduled_for')
      .eq('user_id', user.id)
      .in('scheduled_for', [today, yesterdayString]);

    if (goalError) throw goalError;

    // Filter to find topics relevant to today's goal completion check
    const topicsToCheck = (relevantRoadmapItems || []).filter((t: RoadmapItem) =>
        (t.scheduled_for === today) || (t.scheduled_for === yesterdayString && t.status !== 'completed')
    );

    if (topicsToCheck.length === 0) {
      console.log(`[Daily Goal Check] No relevant topics found for today (${today}) or unfinished from yesterday for user ${user.id}.`);
      return false; // No topics scheduled or relevant for today's goal check
    }

    // Check if ALL relevant topics are now completed (including the one just passed)
    const allDailyTopicsNowCompleted = topicsToCheck.every((t: RoadmapItem) =>
      t.status === 'completed' || t.topic_id === completedTopicId
    );

    if (allDailyTopicsNowCompleted) {
      console.log(`[Daily Goal Check] All relevant topics for ${today} (or carried over) completed for user ${user.id}.`);

      // Check if the goal for TODAY has already been marked as completed and awarded
      const { data: dailyProgress, error: progressError } = await supabase
        .from('daily_progress')
        .select('completed')
        .eq('user_id', user.id)
        .eq('log_date', today)
        .single();

      // Ignore 'PGRST116' which means no row found (goal not completed yet)
      if (progressError && progressError.code !== 'PGRST116') {
        throw progressError;
      }

      // If goal not already completed today
      if (!dailyProgress || !dailyProgress.completed) {
        // --- Calculate Dynamic XP ---
        // Count ONLY the topics scheduled specifically for TODAY
        const topicsScheduledTodayCount = relevantRoadmapItems.filter((t: RoadmapItem) => t.scheduled_for === today).length;
        const dynamicXpAmount = Math.max(5, topicsScheduledTodayCount * 5); // Minimum 5 XP even if 0 topics today? Or just `topicsScheduledTodayCount * 5`? Let's ensure at least 5 for now.
        // --- End Calculate Dynamic XP ---

        console.log(`[Daily Goal Check] Awarding ${dynamicXpAmount} XP for completing daily goal (${topicsScheduledTodayCount} topics scheduled today) for user ${user.id}.`);

        // Award dynamic XP and update progress/streak
        await supabase.rpc('award_xp', { p_user_id: user.id, p_amount: dynamicXpAmount, p_description: "Daily Goal Completed!" });
        await supabase.rpc('update_daily_progress_and_streak', { p_user_id: user.id });
        await supabase.from('daily_progress').upsert({ user_id: user.id, log_date: today, completed: true });

        return true; // Indicate that the daily goal XP was awarded
      } else {
        console.log(`[Daily Goal Check] Daily goal for ${today} already completed for user ${user.id}. No XP awarded.`);
      }
    } else {
         console.log(`[Daily Goal Check] Not all relevant topics completed yet for ${today} for user ${user.id}.`);
    }
    return false; // Daily goal not completed or already awarded
  } catch (error: unknown) { // FIX: Use unknown
        console.error("Error in checkAndAwardDailyGoal:", error);
        return false;
    }
}
// --- END OF HELPER FUNCTION ---


export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { topicId, testType, answers, timeTaken } = await request.json();

  if (!testType || !answers) {
      return NextResponse.json({ error: 'Missing required fields for grading.' }, { status: 400 });
  }

  try {
    let questions: QuestionWithTestCases[] = []; // FIX: Use specific type
        let testId: string | null = null;

    if (testType === 'custom') {
        const questionIds = Object.keys(answers);
        if (questionIds.length === 0) {
            return NextResponse.json({ error: 'No answers provided for custom test.' }, { status: 400 });
        }
        const { data: questionsData, error: questionsError } = await supabase
            .from('questions')
            .select('*, test_cases, languages(name, version)')
            .in('id', questionIds);
        
        if (questionsError) throw questionsError;
        questions = (questionsData as QuestionWithTestCases[] | null) || [];
        testId = null; 
    } else {
        const { data: testData, error: testError } = await supabase
            .from('tests')
            .select('id, test_questions( questions(*, test_cases, languages(name, version)) )')
            .eq('topic_id', topicId)
            .eq('test_type', testType)
            .single();

        if (testError || !testData || !(testData as TestData).test_questions) {
            throw new Error(`Test for topic ${topicId} of type ${testType} not found.`);
        }
        questions = (testData as TestData).test_questions
  .flatMap((tq: TestQuestionJoin) => tq.questions)
  .filter((q): q is QuestionWithTestCases => q !== null && q !== undefined);
            testId = (testData as TestData).id;
    }

    if (questions.length === 0) {
        return NextResponse.json({ error: 'No questions found for this submission.' }, { status: 404 });
    }

    let correctCount = 0;
    const results = [];

    // --- THIS IS THE CORRECTED LOOP ---
    // All variables are declared *inside* the loop or before it.
    for (const question of questions) {
      const userAnswer = answers[question.id] || '';
      let isCorrect = false;
      let userOutput = '';

      if (question.question_type === 'theory') {
        isCorrect = userAnswer === question.correct_answer;
      } else if (question.question_type === 'coding') {
        // Get language information for this question
        const languageName = question.languages?.name || 'python';
        const langInfo = getPistonLanguage(languageName);
        
        if (!langInfo) {
          console.error(`Language "${languageName}" is not configured for question ${question.id}`);
          // Skip this question or use default python
          continue;
        }

        const testCases: TestCase[] = (question.test_cases && question.test_cases.length > 0)
            ? question.test_cases
            : [{ input: '', output: question.correct_answer }];

        let allTestsPassed = true;
        for (const tc of testCases) {
          const executeResponse = await fetch(new URL('/api/execute', request.url).href, {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ 
               code: userAnswer, 
               language: langInfo.pistonName, 
               version: langInfo.version,
               stdin: tc.input || '' 
             }),
          });
          
          if (!executeResponse.ok) {
            allTestsPassed = false;
            const errorData = await executeResponse.json();
            userOutput = errorData.error || 'Execution failed';
            break;
          }
          
          const result = await executeResponse.json();
          userOutput = result.stdout || result.stderr || '';
          
          // Compare output with expected result
          const actualOutput = (userOutput || '').trim();
          const expectedOutput = (tc.output || '').trim();
          
          // Use flexible comparison like in practice tab
          let outputMatches = actualOutput === expectedOutput;
          
          if (!outputMatches && actualOutput && expectedOutput) {
            // Try different comparison strategies
            const comparisons = [
              // Remove all whitespace
              actualOutput.replace(/\s/g, '') === expectedOutput.replace(/\s/g, ''),
              // Normalize whitespace
              actualOutput.replace(/\s+/g, ' ').trim() === expectedOutput.replace(/\s+/g, ' ').trim(),
              // Remove quotes if present
              actualOutput.replace(/['"]/g, '') === expectedOutput.replace(/['"]/g, ''),
              // Case insensitive
              actualOutput.toLowerCase() === expectedOutput.toLowerCase(),
              // Check if output contains expected
              actualOutput.includes(expectedOutput),
              // Check if expected contains output
              expectedOutput.includes(actualOutput)
            ];
            
            outputMatches = comparisons.some(Boolean);
          }
          
          if (!outputMatches) {
            allTestsPassed = false;
            break;
          }
        }
        isCorrect = allTestsPassed;
      }

      if (isCorrect) correctCount++;
      // The push is INSIDE the loop, so all variables are in scope.
      results.push({ question, userAnswer, isCorrect, userOutput });
    }
    // --- END OF LOOP ---

    const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    let xpAwarded = 0;
    const PASS_MARK = 75;
    let dailyGoalCompleted = false; // This is new

    if ((testType === 'basic' || testType === 'advanced') && score >= PASS_MARK) {
        const { data: currentProgress } = await supabase.from('user_topic_progress').select('level').eq('user_id', user.id).eq('topic_id', topicId).single();
        const currentLevel = currentProgress?.level;

        if (testType === 'basic' && currentLevel !== 'completed' && currentLevel !== 'advanced_completed') {
            xpAwarded = 10;
            // Use Promise.all to update both tables
            await Promise.all([
              supabase.from('user_topic_progress').upsert({ user_id: user.id, topic_id: topicId, level: 'completed' }),
              supabase.from('user_roadmap_topics').update({ status: 'completed' }).eq('user_id', user.id).eq('topic_id', topicId),
              supabase.rpc('award_xp', { p_user_id: user.id, p_amount: xpAwarded, p_description: `Passed basic test for ${topicId}` })
            ]);

            // Now that the test is passed, check if this completes the daily goal
            dailyGoalCompleted = await checkAndAwardDailyGoal(supabase, user, topicId);

        } else if (testType === 'advanced' && currentLevel !== 'advanced_completed') {
            xpAwarded = 30;
            // Use Promise.all to update both tables
            await Promise.all([
              supabase.from('user_topic_progress').upsert({ user_id: user.id, topic_id: topicId, level: 'advanced_completed' }),
              supabase.from('user_roadmap_topics').update({ status: 'completed' }).eq('user_id', user.id).eq('topic_id', topicId),
              supabase.rpc('award_xp', { p_user_id: user.id, p_amount: xpAwarded, p_description: `Passed advanced test for ${topicId}` })
            ]);
            
            // Check for daily goal completion here too
            dailyGoalCompleted = await checkAndAwardDailyGoal(supabase, user, topicId);
        }
    }

    // Log the attempt, even if it's a custom test (testId can be null)
    await supabase.from('user_test_attempts').insert({
        user_id: user.id,
        test_id: testId,
        score: score,
        time_taken_seconds: timeTaken || 0,
        answers: answers
    });

    revalidatePath('/(dashboard)', 'layout');

    // Return the new flag to the client
    return NextResponse.json({
      score,
      timeTaken: timeTaken || 0,
      xpAwarded,
      passed: score >= PASS_MARK,
      results,
      dailyGoalCompleted: dailyGoalCompleted 
    });

  } catch (error: unknown) {
    console.error('Grading API Error:', error);
    return NextResponse.json({ error: (error instanceof Error ? error.message : String(error)) || 'An internal server error occurred during grading.' }, { status: 500 });
  }
}