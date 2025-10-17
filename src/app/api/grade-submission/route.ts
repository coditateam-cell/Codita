// src/app/api/grade-submission/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

type TestCase = {
  input: string;
  output: string;
};

type DailyGoalTopic = {
  topic_id: string;
  status: string;
};

// --- HELPER FUNCTION ---
async function checkAndAwardDailyGoal(supabase: any, user: any, topicId: string) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toISOString().split('T')[0];

    const { data: dailyGoalTopics, error: goalError } = await supabase
      .from('user_roadmap_topics')
      .select('topic_id, status')
      .eq('user_id', user.id)
      .in('scheduled_for', [today, yesterdayString]);

    if (goalError) throw goalError;

    // --- 2. APPLY THE TYPE TO 't' ---
    const relevantTopics = (dailyGoalTopics || []).filter((t: DailyGoalTopic) => 
      t.status !== 'completed' || t.topic_id === topicId
    );

    if (relevantTopics.length === 0) {
      return false;
    }

    // --- 3. APPLY THE TYPE TO 't' HERE AS WELL ---
    const allDailyTopicsCompleted = relevantTopics.every((t: DailyGoalTopic) => 
      t.status === 'completed' || t.topic_id === topicId
    );

    if (allDailyTopicsCompleted) {
      // ... (rest of the function is correct)
      const { data: dailyProgress, error: progressError } = await supabase
        .from('daily_progress')
        .select('completed')
        .eq('user_id', user.id)
        .eq('log_date', today)
        .single();
      
      if (progressError && progressError.code !== 'PGRST116') {
        throw progressError;
      }

      if (!dailyProgress || !dailyProgress.completed) {
        await supabase.rpc('award_xp', { p_user_id: user.id, p_amount: 5, p_description: "Daily Goal Completed!" });
        await supabase.rpc('update_daily_progress_and_streak', { p_user_id: user.id });
        await supabase.from('daily_progress').upsert({ user_id: user.id, log_date: today, completed: true });
        
        return true; 
      }
    }
    return false;
  } catch (error) {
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
    let questions: any[] = [];
    let testId: string | null = null;

    if (testType === 'custom') {
        const questionIds = Object.keys(answers);
        if (questionIds.length === 0) {
            return NextResponse.json({ error: 'No answers provided for custom test.' }, { status: 400 });
        }
        const { data: questionsData, error: questionsError } = await supabase
            .from('questions')
            .select('*, test_cases')
            .in('id', questionIds);
        
        if (questionsError) throw questionsError;
        questions = questionsData || [];
        testId = null; 
    } else {
        const { data: testData, error: testError } = await supabase
            .from('tests')
            .select('id, test_questions( questions(*, test_cases) )')
            .eq('topic_id', topicId)
            .eq('test_type', testType)
            .single();

        if (testError || !testData || !testData.test_questions) {
            throw new Error(`Test for topic ${topicId} of type ${testType} not found.`);
        }
        questions = testData.test_questions.map((tq: any) => tq.questions).filter(Boolean);
        testId = testData.id;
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
        const testCases: TestCase[] = (question.test_cases && question.test_cases.length > 0)
            ? question.test_cases
            : [{ input: '', output: question.correct_answer }];

        let allTestsPassed = true;
        for (const tc of testCases) {
          const executeResponse = await fetch(new URL('/api/execute', request.url).href, {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ code: userAnswer, language: 'python', stdin: tc.input || '' }),
          });
          const result = await executeResponse.json();
          userOutput = result.output || result.error || '(No output)';

          if (!executeResponse.ok || result.output?.trim() !== tc.output.trim()) {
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

  } catch (error: any) {
    console.error('Grading API Error:', error);
    return NextResponse.json({ error: error.message || 'An internal server error occurred during grading.' }, { status: 500 });
  }
}