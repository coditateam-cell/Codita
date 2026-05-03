// src/app/api/grade-custom-test/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js'; // Import SupabaseClient if needed for helpers
import { getPistonLanguage } from '@/lib/utils';

// Define types (you might want these in a shared types file)
type TestCase = { input: string; output: string };
type QuestionWithTestCases = {
  id: string;
  question_type: 'theory' | 'coding';
  correct_answer: string;
  test_cases?: TestCase[] | null;
  languages?: { name: string; version: string } | null;
  // Add other necessary question fields if needed for results display
  question_text: string;
  options?: { [key: string]: string } | null;
  explanation?: string | null;
  code_stub?: string | null;
};
type AnswerMap = { [key: string]: string };
type TestResult = {
    question: QuestionWithTestCases;
    userAnswer: string;
    isCorrect: boolean;
    userOutput?: string;
};

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Expect questionIds (all IDs in the test) and answers (user responses)
  const { questionIds, answers, timeTaken } = await request.json();

  if (!questionIds || !Array.isArray(questionIds) || questionIds.length === 0 || !answers) {
    return NextResponse.json({ error: 'Missing required fields: questionIds (array) and answers (object).' }, { status: 400 });
  }

  try {
    // --- Step 1: Fetch ALL questions for this custom test ---
    const { data: questionsData, error: questionsError } = await supabase
      .from('questions')
      .select('*, test_cases, languages(name, version)') // Select needed fields + test_cases + languages
      .in('id', questionIds);

    if (questionsError) throw questionsError;

    const questions: QuestionWithTestCases[] = (questionsData as QuestionWithTestCases[] | null) || [];
    const totalQuestionsInTest = questions.length;

    if (totalQuestionsInTest === 0) {
      return NextResponse.json({ error: 'No questions found for the provided IDs.' }, { status: 404 });
    }

    // Ensure questions are in the order provided by questionIds if needed (optional)
    const questionsById = new Map(questions.map(q => [q.id, q]));
    const orderedQuestions = questionIds.map(id => questionsById.get(id)).filter(q => q !== undefined) as QuestionWithTestCases[];


    // --- Step 2: Grade each question (including unanswered) ---
    let correctCount = 0;
    const results: TestResult[] = [];

    for (const question of orderedQuestions) { // Iterate through ALL questions
      const userAnswer = answers[question.id] || ''; // Get answer or default to empty string
      const isAnswered = answers.hasOwnProperty(question.id); // Check if user provided an answer
      let isCorrect = false;
      let userOutput = '';

      if (!isAnswered) {
        // Unanswered questions are incorrect
        isCorrect = false;
        userOutput = '(Not Answered)';
      } else if (question.question_type === 'theory') {
        isCorrect = userAnswer === question.correct_answer;
      } else if (question.question_type === 'coding') {
        // --- Coding Question Grading Logic (using Piston API via /api/execute) ---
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
            : [{ input: '', output: question.correct_answer }]; // Fallback if no specific test cases

        let allTestsPassed = true;
        for (const tc of testCases) {
          try {
            const executeResponse = await fetch(new URL('/api/execute', request.url).href, { // Use request.url to build absolute URL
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
              const errorData = await executeResponse.json();
              userOutput = errorData.error || 'Execution failed';
              allTestsPassed = false;
              break;
            }
            
            const result = await executeResponse.json();
            userOutput = result.stdout || result.stderr || '';
            
            // Compare output with expected result using flexible comparison
            const actualOutput = (userOutput || '').trim();
            const expectedOutput = (tc.output || '').trim();
            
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
              break; // Stop checking test cases for this question on first failure
            }
          } catch (execError) {
              console.error(`Execution failed for question ${question.id}:`, execError);
              userOutput = `(Execution Failed: ${(execError as Error).message})`;
              allTestsPassed = false;
              break;
          }
        }
        isCorrect = allTestsPassed;
        // --- End Coding Logic ---
      }

      if (isCorrect) correctCount++;

      results.push({
        // Ensure the full question object needed by ReviewCodeBlock/TheoryQuestion is included
        question: {
            id: question.id,
            question_type: question.question_type,
            question_text: question.question_text,
            options: question.options, // Pass options for theory review
            correct_answer: question.correct_answer, // Pass correct answer for review
            explanation: question.explanation, // Pass explanation for review
            code_stub: question.code_stub, // Pass stub if needed
            test_cases: question.test_cases // Pass test cases if needed for review (optional)
        },
        userAnswer,
        isCorrect,
        userOutput // Include the captured output
      });
    }

    // --- Step 3: Calculate Score & Prepare Response ---
    const score = totalQuestionsInTest > 0 ? Math.round((correctCount / totalQuestionsInTest) * 100) : 0;
    const PASS_MARK = 75; // Or your defined pass mark for custom tests

    // --- Step 4: Log the attempt ---
    // Note: test_id is null for custom tests. You might want to add a column
    // to store the questionIds array (`jsonb` or `uuid[]`) for better tracking.
    const { error: logError } = await supabase.from('user_test_attempts').insert({
        user_id: user.id,
        test_id: null, // Explicitly null for custom tests
        score: score,
        time_taken_seconds: timeTaken || 0,
        answers: answers,
        // custom_test_question_ids: questionIds // Add this if you modify the table
    });
     if (logError) {
        console.error("Error logging custom test attempt:", logError);
        // Decide if this is critical; maybe just log and continue
    }


    // --- Step 5: Return results ---
    return NextResponse.json({
      score,
      timeTaken: timeTaken || 0,
      xpAwarded: 0, // Custom tests might not award XP directly, or you can add logic here
      passed: score >= PASS_MARK,
      results,
      dailyGoalCompleted: false // Custom tests likely don't count towards daily goals
    });

  } catch (error: unknown) {
    console.error('Custom Test Grading API Error:', error);
    return NextResponse.json({ error: (error instanceof Error ? error.message : String(error)) || 'An internal server error occurred during grading.' }, { status: 500 });
  }
}