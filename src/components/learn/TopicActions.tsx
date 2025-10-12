// src/components/learn/TopicActions.tsx (Complete and Final Version)
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import TheoryQuestion from './TheoryQuestion';
import InteractiveCodingQuestion from './InteractiveCodingQuestion';
import { Toaster, toast } from 'sonner';
import { Loader2, ArrowLeft, ArrowRight, RefreshCw, ShieldCheck, CheckCircle, XCircle, Timer, BookOpen } from 'lucide-react';

// --- Type Definitions ---
type Question = { id: string; question_type: 'theory' | 'coding'; question_text: string; options: { [key: string]: string }; correct_answer: string; explanation: string; code_stub?: string | null; };
type TopicProgress = { assignment_completed?: boolean; level?: string | null; };
type TestResult = { question: Question; userAnswer: string; isCorrect: boolean; };
type TestType = 'basic' | 'advanced';

interface TopicActionsProps {
  topic: { id: string; title: string; };
  topicId: string;
  assignmentQuestions: Question[];
  testQuestions: Question[];
  advancedTestQuestions: Question[];
  topicProgress: TopicProgress | null;
}

const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export default function TopicActions({ topic, topicId, assignmentQuestions, testQuestions, advancedTestQuestions, topicProgress }: TopicActionsProps) {
  const router = useRouter();

  // --- Assignment State ---
  const [isAssignmentOpen, setIsAssignmentOpen] = useState(false);
  const [isSubmittingAssignment, setIsSubmittingAssignment] = useState(false);
  const [isAssignmentSubmitted, setIsAssignmentSubmitted] = useState(false);
  const [assignmentAnswers, setAssignmentAnswers] = useState<{ [key: string]: string }>({});
  const [currentAssignmentIndex, setCurrentAssignmentIndex] = useState(0);

  // --- Test State ---
  const [activeTest, setActiveTest] = useState<TestType | null>(null);
  const [testStage, setTestStage] = useState<'progress' | 'results'>('progress');
  const [resultsView, setResultsView] = useState<'summary' | 'review'>('summary');
  const [currentTestIndex, setCurrentTestIndex] = useState(0);
  const [testAnswers, setTestAnswers] = useState<{ [key: string]: string }>({});
  const [testScore, setTestScore] = useState(0);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isGrading, setIsGrading] = useState(false);
  const [isSavingProgress, setIsSavingProgress] = useState(false);
  const [resetAlert, setResetAlert] = useState<{ open: boolean; type: TestType | null }>({ open: false, type: null });
  const [timeLeft, setTimeLeft] = useState(0);
  const [timeTaken, setTimeTaken] = useState(0);

  const currentQuestions = activeTest === 'basic' ? testQuestions : advancedTestQuestions;
  const currentTestQuestion = currentQuestions[currentTestIndex];
  const currentAssignmentQuestion = assignmentQuestions[currentAssignmentIndex];
  
  // --- Timer Logic & Grading ---
  const handleGradeTest = useCallback(async () => {
    if (isGrading) return;
    setIsGrading(true);

    const timeLimit = activeTest === 'basic' ? 15 * 60 : 20 * 60;
    const calculatedTimeTaken = timeLimit - timeLeft;
    setTimeTaken(calculatedTimeTaken);

    const results: TestResult[] = [];
    let correctCount = 0;

    for (const q of currentQuestions) {
      const userAnswer = testAnswers[q.id] || '';
      let isCorrect = false;

      if (q.question_type === 'theory') {
        isCorrect = userAnswer === q.correct_answer;
      } else if (q.question_type === 'coding') {
        try {
          const response = await fetch('/api/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: userAnswer, language: 'python' }),
          });
          const data = await response.json();
          if (response.ok && data.output?.trim() === q.correct_answer.trim()) {
            isCorrect = true;
          }
        } catch (error) {
          console.error(`Error executing code for question ${q.id}:`, error);
        }
      }
      
      if (isCorrect) correctCount++;
      results.push({ question: q, userAnswer, isCorrect });
    }

    const score = currentQuestions.length > 0 ? Math.round((correctCount / currentQuestions.length) * 100) : 0;
    setTestScore(score);
    setTestResults(results);
    setTestStage('results');
    setResultsView('summary');
    setIsGrading(false);

    // This needs to be improved to get the actual test ID
    const testIdToSave = "placeholder-test-id"; 

    try {
        await fetch('/api/test-attempt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                test_id: testIdToSave,
                score,
                time_taken_seconds: calculatedTimeTaken,
                answers: testAnswers,
            })
        });
    } catch (error) {
        console.error("Failed to save test attempt:", error);
    }
    
    const passMark = 75;
    const newLevel = activeTest === 'basic' ? 'completed' : 'advanced_completed';

    if (score >= passMark) {
        setIsSavingProgress(true);
        try {
            await fetch('/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topicId, level: newLevel }),
            });
            toast.success(`Congratulations! You've passed the ${activeTest} test.`);
            router.refresh();
        } catch (error) {
            toast.error("Failed to save your mastery level.");
        } finally {
            setIsSavingProgress(false);
        }
    }
  }, [isGrading, activeTest, timeLeft, currentQuestions, testAnswers, topicId, router]);

  useEffect(() => {
    if (testStage !== 'progress' || !activeTest) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleGradeTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [testStage, activeTest, handleGradeTest]);

  // --- Handlers ---
  const openTest = (type: TestType) => {
    const timeLimit = type === 'basic' ? 15 * 60 : 20 * 60;
    setTimeLeft(timeLimit);
    setTimeTaken(0);
    setActiveTest(type);
  };
  
  const handleAssignmentAnswerChange = (questionId: string, answer: string) => {
    setAssignmentAnswers(prev => ({ ...prev, [questionId]: answer }));
    if (isAssignmentSubmitted) setIsAssignmentSubmitted(false);
  };

  const checkAssignmentAnswers = () => {
    if (Object.keys(assignmentAnswers).length < assignmentQuestions.length) {
      toast.error("Please answer all questions before checking your answers.");
      return;
    }
    setIsAssignmentSubmitted(true);
    toast.info("Answers checked! Review your feedback below.");
  };

  const handleSolveAgain = () => {
    setAssignmentAnswers({});
    setIsAssignmentSubmitted(false);
    setCurrentAssignmentIndex(0);
    toast.info("Assignment has been reset.");
  };

  const handleMarkAssignmentComplete = async () => {
    setIsSubmittingAssignment(true);
    try {
      await fetch('/api/progress/assignment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topicId }) });
      toast.success("Assignment marked complete!");
      setIsAssignmentOpen(false);
      router.refresh();
    } catch (error) {
      toast.error("Failed to save progress.");
    } finally {
      setIsSubmittingAssignment(false);
    }
  };

  const handleTestAnswerChange = (answer: string) => {
    const questionId = currentQuestions[currentTestIndex].id;
    setTestAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleResetAndRetake = async (type: TestType) => {
    setResetAlert({ open: false, type: null });
    
    if (type === 'basic' && (topicProgress?.level === 'completed' || topicProgress?.level === 'advanced_completed')) {
        const promise = fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topicId, level: null }), 
        });
        toast.promise(promise, {
            loading: 'Resetting progress...',
            success: (res) => {
                if (!res.ok) throw new Error('Failed to reset.');
                router.refresh();
                openTest('basic');
                return "Progress reset. You can take the test again.";
            },
            error: "Failed to reset progress."
        });
    } else if (type === 'advanced') {
        resetTestState();
        openTest('advanced');
    }
  };

  const resetTestState = () => {
    setCurrentTestIndex(0);
    setTestAnswers({});
    setTestScore(0);
    setTestResults([]);
    setTestStage('progress');
    setResultsView('summary');
  };
  
  const closeTest = () => {
      setActiveTest(null);
      setTimeout(() => resetTestState(), 300);
  }

  return (
    <>
      <Toaster richColors />
      <div className="mt-8 rounded-lg border bg-background p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Your Next Step</h2>
        <p className="mt-2 text-muted-foreground">Complete the assignment, then pass the test to master this topic.</p>
        <div className="mt-4 flex flex-col sm:flex-row gap-4">

          <Dialog open={isAssignmentOpen} onOpenChange={setIsAssignmentOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary">
                {topicProgress?.assignment_completed ? 'Assignment Done ✓' : '1. Start Assignment'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
              <DialogHeader>
                <DialogTitle>Assignment: {topic.title}</DialogTitle>
                <DialogDescription>
                  {assignmentQuestions.length > 0 ? `Question ${currentAssignmentIndex + 1} of ${assignmentQuestions.length}` : 'No questions available.'}
                </DialogDescription>
              </DialogHeader>
              <div className="flex-1 overflow-y-auto p-1 pr-4">
                {currentAssignmentQuestion ? (
                  currentAssignmentQuestion.question_type === 'theory' ? (
                    <TheoryQuestion
                      key={currentAssignmentQuestion.id}
                      question={currentAssignmentQuestion}
                      userAnswer={assignmentAnswers[currentAssignmentQuestion.id] || null}
                      onAnswerChange={(answer) => handleAssignmentAnswerChange(currentAssignmentQuestion.id, answer)}
                      isSubmitted={isAssignmentSubmitted}
                      isCorrect={isAssignmentSubmitted ? assignmentAnswers[currentAssignmentQuestion.id] === currentAssignmentQuestion.correct_answer : null}
                    />
                  ) : (
                    <InteractiveCodingQuestion
                      key={currentAssignmentQuestion.id}
                      questionText={currentAssignmentQuestion.question_text}
                      initialCode={assignmentAnswers[currentAssignmentQuestion.id] || currentAssignmentQuestion.code_stub || ''}
                      onCodeChange={(code) => handleAssignmentAnswerChange(currentAssignmentQuestion.id, code)}
                    />
                  )
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>There are no questions in this assignment yet.</p>
                  </div>
                )}
              </div>
              <DialogFooter className="border-t pt-4 justify-between">
                <div>
                  {isAssignmentSubmitted && (
                    <Button variant="outline" onClick={handleSolveAgain}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Solve Again
                    </Button>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setCurrentAssignmentIndex(p => p - 1)} disabled={currentAssignmentIndex === 0}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                  </Button>
                  {currentAssignmentIndex < assignmentQuestions.length - 1 ? (
                    <Button onClick={() => setCurrentAssignmentIndex(p => p + 1)}>
                      Next <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    isAssignmentSubmitted ? (
                      <Button onClick={handleMarkAssignmentComplete} disabled={isSubmittingAssignment} className="bg-green-600 hover:bg-green-700">
                        {isSubmittingAssignment && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Mark as Complete & Close
                      </Button>
                    ) : (
                      <Button onClick={checkAssignmentAnswers}>Check Answers</Button>
                    )
                  )}
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button 
            onClick={() => (topicProgress?.level === 'completed' || topicProgress?.level === 'advanced_completed') ? setResetAlert({ open: true, type: 'basic' }) : openTest('basic')}
            variant="default" 
            disabled={!topicProgress?.assignment_completed}
          >
            {(topicProgress?.level === 'completed' || topicProgress?.level === 'advanced_completed') ? 'Basic Test Passed ✓' : '2. Take Basic Test'}
          </Button>

          <Button 
            onClick={() => topicProgress?.level === 'advanced_completed' ? setResetAlert({ open: true, type: 'advanced' }) : openTest('advanced')}
            variant="outline" 
            disabled={topicProgress?.level !== 'completed' && topicProgress?.level !== 'advanced_completed'}
          >
            <ShieldCheck className="mr-2 h-4 w-4"/>
            {topicProgress?.level === 'advanced_completed' ? 'Advanced Test Passed ✓' : '3. Take Advanced Test'}
          </Button>

          <Dialog open={!!activeTest} onOpenChange={(isOpen) => { if (!isOpen) closeTest(); }}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
              {currentQuestions.length === 0 ? (
                <div className="text-center p-8 m-auto">
                  <DialogHeader>
                    <DialogTitle>Test Not Available</DialogTitle>
                    <DialogDescription>There are no questions for the {activeTest} test yet.</DialogDescription>
                  </DialogHeader>
                </div>
              ) : testStage === 'progress' ? (
                <>
                  <DialogHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <DialogTitle className="capitalize">{activeTest} Test: {topic.title}</DialogTitle>
                        <DialogDescription>Question {currentTestIndex + 1} of {currentQuestions.length}</DialogDescription>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-lg font-semibold bg-muted px-3 py-1 rounded-md">
                        <Timer className="h-5 w-5" />
                        {formatTime(timeLeft)}
                      </div>
                    </div>
                  </DialogHeader>
                  <div className="flex-1 overflow-y-auto p-1 pr-4">
                    {currentTestQuestion?.question_type === 'theory' ? (
                      <TheoryQuestion
                        key={currentTestQuestion.id}
                        question={currentTestQuestion}
                        userAnswer={testAnswers[currentTestQuestion.id] || null}
                        onAnswerChange={handleTestAnswerChange}
                        isSubmitted={false}
                        isCorrect={null}
                      />
                    ) : (
                      <InteractiveCodingQuestion
                        key={currentTestQuestion.id}
                        questionText={currentTestQuestion.question_text}
                        initialCode={testAnswers[currentTestQuestion.id] || currentTestQuestion.code_stub || ''}
                        onCodeChange={handleTestAnswerChange}
                      />
                    )}
                  </div>
                  <DialogFooter className="justify-between border-t pt-4">
                    <Button variant="outline" onClick={() => setCurrentTestIndex(p => p - 1)} disabled={currentTestIndex === 0}>
                      <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                    </Button>
                    {currentTestIndex < currentQuestions.length - 1 ? (
                      <Button onClick={() => setCurrentTestIndex(p => p + 1)}>
                        Next <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button onClick={handleGradeTest} className="bg-green-600 hover:bg-green-700" disabled={isGrading}>
                        {isGrading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Finish & Grade Test
                      </Button>
                    )}
                  </DialogFooter>
                </>
              ) : (
                resultsView === 'summary' ? (
                  <>
                    <DialogHeader className="text-center shrink-0 m-auto">
                      <DialogTitle className="text-2xl">Test Complete!</DialogTitle>
                      <div className="flex justify-center items-center gap-8 py-4">
                          <div className="text-center">
                              <p className="text-sm text-muted-foreground">SCORE</p>
                              <p className="text-5xl font-bold">{testScore}%</p>
                          </div>
                          <div className="text-center">
                              <p className="text-sm text-muted-foreground">TIME TAKEN</p>
                              <p className="text-5xl font-bold">{formatTime(timeTaken)}</p>
                          </div>
                      </div>
                      <DialogDescription className="text-base">
                        {testScore >= 75 ? "Great work! You've passed the test." : "You didn't pass this time. Review your answers and try again!"}
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="justify-center border-t pt-4">
                      <Button variant="outline" onClick={() => setResultsView('review')}>
                        <BookOpen className="mr-2 h-4 w-4" /> Review Questions
                      </Button>
                      <Button onClick={closeTest}>Close</Button>
                    </DialogFooter>
                  </>
                ) : (
                  <>
                    <DialogHeader className="shrink-0">
                        <DialogTitle>Review Your Answers</DialogTitle>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto p-4 border-t mt-4 space-y-6">
                      {testResults.map((result, index) => {
                        const userAnswerText = result.question.question_type === 'theory' 
                          ? result.question.options[result.userAnswer] || '(Not answered)'
                          : result.userAnswer || '(Not answered)';
                        const correctAnswerText = result.question.question_type === 'theory'
                          ? result.question.options[result.question.correct_answer]
                          : result.question.correct_answer;
                          
                        return (
                          <div key={index} className="rounded-lg border p-4">
                              <div className="flex items-start gap-4">
                                  {result.isCorrect ? <CheckCircle className="h-5 w-5 text-green-500 mt-1" /> : <XCircle className="h-5 w-5 text-red-500 mt-1" />}
                                  <p className="flex-1 font-medium whitespace-pre-wrap">{result.question.question_text}</p>
                              </div>
                              <div className="mt-4 pl-9 text-sm space-y-3">
                                  {!result.isCorrect && result.question.question_type === 'theory' && (
                                    <div>
                                        <p className="text-muted-foreground">Your answer:</p>
                                        <pre className="font-mono bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 p-2 rounded-md mt-1 whitespace-pre-wrap">{userAnswerText}</pre>
                                    </div>
                                  )}
                                  <div>
                                    <p className="text-muted-foreground">Correct answer:</p>
                                    <pre className="font-mono bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 p-2 rounded-md mt-1 whitespace-pre-wrap">{correctAnswerText}</pre>
                                  </div>
                                  {result.question.explanation && (
                                    <div>
                                      <p className="text-muted-foreground">Explanation:</p>
                                      <p className="mt-1 italic">{result.question.explanation}</p>
                                    </div>
                                  )}
                              </div>
                          </div>
                        )
                      })}
                    </div>
                    <DialogFooter className="justify-center border-t pt-4">
                      <Button variant="outline" onClick={() => setResultsView('summary')}>Back to Summary</Button>
                      <Button onClick={closeTest}>Close</Button>
                    </DialogFooter>
                  </>
                )
              )}
            </DialogContent>
          </Dialog>

          <AlertDialog open={resetAlert.open} onOpenChange={(isOpen) => setResetAlert({ ...resetAlert, open: isOpen })}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will reset your score for the {resetAlert.type} test, allowing you to take it again. Your mastery level for this topic will be updated.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleResetAndRetake(resetAlert.type!)}>
                  Yes, Reset and Retake
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

        </div>
      </div>
    </>
  );
}