// src/app/api/grade-submission/route.ts (Upgraded to handle Custom Tests)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

type TestCase = {
  input: string;
  output: string;
};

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

    // --- THIS IS THE FIX ---
    // Handle 'custom' tests differently from pre-defined tests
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
        // For custom tests, we don't have a specific test_id in the `tests` table.
        testId = null; 
    } else {
        // Handle pre-defined tests like 'basic', 'advanced', 'assignment'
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
    // --- END OF FIX ---

    if (questions.length === 0) {
        return NextResponse.json({ error: 'No questions found for this submission.' }, { status: 404 });
    }

    let correctCount = 0;
    const results = [];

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
      results.push({ question, userAnswer, isCorrect, userOutput });
    }

    

    const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    let xpAwarded = 0;
    const PASS_MARK = 75;

    if ((testType === 'basic' || testType === 'advanced') && score >= PASS_MARK) {
        const { data: currentProgress } = await supabase.from('user_topic_progress').select('level').eq('user_id', user.id).eq('topic_id', topicId).single();
        const currentLevel = currentProgress?.level;

        if (testType === 'basic' && currentLevel !== 'completed' && currentLevel !== 'advanced_completed') {
            xpAwarded = 10;
            await supabase.from('user_topic_progress').upsert({ user_id: user.id, topic_id: topicId, level: 'completed' });
            await supabase.rpc('award_xp', { p_user_id: user.id, p_amount: xpAwarded, p_description: `Passed basic test for ${topicId}` });
        } else if (testType === 'advanced' && currentLevel !== 'advanced_completed') {
            xpAwarded = 30;
            await supabase.from('user_topic_progress').upsert({ user_id: user.id, topic_id: topicId, level: 'advanced_completed' });
            await supabase.rpc('award_xp', { p_user_id: user.id, p_amount: xpAwarded, p_description: `Passed advanced test for ${topicId}` });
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

    return NextResponse.json({
      score,
      timeTaken: timeTaken || 0,
      xpAwarded,
      passed: score >= PASS_MARK,
      results,
    });

  } catch (error: any) {
    console.error('Grading API Error:', error);
    return NextResponse.json({ error: error.message || 'An internal server error occurred during grading.' }, { status: 500 });
  }
}