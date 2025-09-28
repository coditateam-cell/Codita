// src/components/learn/TopicActions.tsx (Final Version)
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TheoryQuestion from './TheoryQuestion';
import CodingQuestion from './CodingQuestion';
import { Toaster, toast } from 'sonner';
import { Loader2, ArrowLeft, ArrowRight, PartyPopper } from 'lucide-react';

// ... (type definitions remain the same) ...
type Question = { id: string; question_type: 'theory' | 'coding'; question_text: string; options: { [key: string]: string }; correct_answer: string; explanation: string; code_stub?: string | null; };
type TopicProgress = { assignment_completed?: boolean; level?: string | null; };

interface TopicActionsProps {
  topicId: string;
  assignmentQuestions: Question[];
  testQuestions: Question[];
  topicProgress: TopicProgress | null;
}

export default function TopicActions({ topicId, assignmentQuestions, testQuestions, topicProgress }: TopicActionsProps) {
  // State for Assignment
  const [isSubmittingAssignment, setIsSubmittingAssignment] = useState(false);
  const [isAssignmentSubmitted, setIsAssignmentSubmitted] = useState(false);
  const [assignmentAnswers, setAssignmentAnswers] = useState<{ [key: string]: string }>({});
  
  // State for Test
  const [isSubmittingTest, setIsSubmittingTest] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [testAnswers, setTestAnswers] = useState<{ [key: string]: string }>({});
  const [testResult, setTestResult] = useState<{ score: number; total: number } | null>(null);

  const router = useRouter();

  // --- Assignment Logic (no changes here) ---
  const handleAssignmentAnswerChange = (questionId: string, selectedOption: string) => {
    setAssignmentAnswers(prev => ({ ...prev, [questionId]: selectedOption }));
    setIsAssignmentSubmitted(false);
  };
  const handleSubmitAssignment = async () => { /* ... same as before ... */ };

  // --- NEW: Test Logic ---
  const handleTestAnswerChange = (questionId: string, answer: string) => {
    setTestAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleGradeTest = async () => {
    let correctCount = 0;
    testQuestions.forEach(q => {
      if (q.question_type === 'theory' && testAnswers[q.id] === q.correct_answer) {
        correctCount++;
      }
      // Note: Coding question grading is not implemented yet, so they won't count.
    });
    
    const score = (correctCount / testQuestions.length) * 100;
    setTestResult({ score: Math.round(score), total: testQuestions.length });

    // Pass if score is >= 70%
    if (score >= 70) {
      setIsSubmittingTest(true);
      try {
        await fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topicId, level: 'completed' }),
        });
        toast.success("You passed! Topic marked as complete.");
        router.refresh();
      } catch (error) {
        toast.error("Failed to save your test result.");
      } finally {
        setIsSubmittingTest(false);
      }
    }
  };

  const currentTestQuestion = testQuestions[currentQuestionIndex];
  const assignmentCompleted = topicProgress?.assignment_completed || false;
  
  return (
    <>
      <Toaster richColors />
      <div className="mt-8 rounded-lg border bg-white p-6">
        <h2 className="text-xl font-semibold">Test Your Knowledge</h2>
        <p className="mt-2 text-gray-500">First, complete the assignment for practice. Then, pass the test to mark the topic as complete.</p>
        <div className="mt-4 flex gap-4">
          
          {/* Assignment Modal */}
          <Dialog>
            {/* ... (Assignment Dialog code remains the same) ... */}
          </Dialog>

          {/* --- Basic Test Modal --- */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={!assignmentCompleted || topicProgress?.level === 'completed'}>
                {topicProgress?.level === 'completed' ? 'Test Passed' : 'Take Basic Test'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
              <DialogHeader><DialogTitle>Basic Test</DialogTitle></DialogHeader>
              
              {!testResult ? (
                // Test in Progress View
                <div className="flex-1 p-4 overflow-y-auto">
                  <p className="text-sm text-gray-500 mb-4">Question {currentQuestionIndex + 1} of {testQuestions.length}</p>
                  {currentTestQuestion?.question_type === 'theory' && (
                    <TheoryQuestion 
                      question={currentTestQuestion}
                      userAnswer={testAnswers[currentTestQuestion.id] || null}
                      onAnswerChange={handleTestAnswerChange}
                      isSubmitted={false} // We don't show instant feedback in tests
                    />
                  )}
                  {currentTestQuestion?.question_type === 'coding' && (
                    <CodingQuestion question={currentTestQuestion} />
                  )}
                </div>
              ) : (
                // Test Result View
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                  <PartyPopper className="h-16 w-16 text-green-500 mb-4" />
                  <h2 className="text-2xl font-bold">Test Complete!</h2>
                  <p className="text-4xl font-bold my-4">{testResult.score}%</p>
                  <p className="text-gray-600">You answered {Math.round(testResult.score/100 * testResult.total)} out of {testResult.total} questions correctly.</p>
                  {testResult.score >= 70 ? (
                    <p className="mt-4 text-lg font-semibold text-green-600">Great work! You’ve cleared the basics 🚀</p>
                  ): (
                    <p className="mt-4 text-lg font-semibold text-red-600">Don’t worry, mastery takes time. Try again!</p>
                  )}
                </div>
              )}

              <DialogFooter>
                {currentQuestionIndex > 0 && !testResult && <Button variant="outline" onClick={() => setCurrentQuestionIndex(prev => prev - 1)}>Previous</Button>}
                {currentQuestionIndex < testQuestions.length - 1 && !testResult && <Button onClick={() => setCurrentQuestionIndex(prev => prev + 1)}>Next</Button>}
                {currentQuestionIndex === testQuestions.length - 1 && !testResult && <Button onClick={handleGradeTest}>Finish & Grade</Button>}
              </DialogFooter>
            </DialogContent>
          </Dialog>

        </div>
      </div>
    </>
  );
}