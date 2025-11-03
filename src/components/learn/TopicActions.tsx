// src/components/learn/TopicActions.tsx (Final, Corrected Version)
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'; // FIX: Removed unused DialogTrigger
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import TheoryQuestion from './TheoryQuestion';
import InteractiveCodingQuestion from './InteractiveCodingQuestion';
import { Toaster, toast } from 'sonner';
import { motion } from 'framer-motion';
import { Loader2, ArrowLeft, ArrowRight, RefreshCw, ShieldCheck, CheckCircle, XCircle, Timer, Check, BookOpen, SkipForward, Award } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// --- Type Definitions ---
type Question = {
  id: string;
  question_type: 'theory' | 'coding';
  question_text: string;
  options: { [key: string]: string };
  correct_answer: string;
  explanation: string;
  code_stub?: string | null;
  languages: { name: string; version: string } | null; // <-- ADD THIS
};
type TopicProgress = { assignment_completed?: boolean; level?: string | null; };
type TestResult = { question: Question; userAnswer: string; isCorrect: boolean; };
type TestType = 'assignment' | 'basic' | 'advanced';
type TestReport = {
  score: number;
  timeTaken: number;
  xpAwarded: number;
  passed: boolean;
  results: TestResult[];
  dailyGoalCompleted?: boolean; // Add this optional property
};

interface TopicActionsProps {
  topic: { id: string; title: string; has_assignment: boolean; has_test: boolean; };
  topicId: string;
  assignmentQuestions: Question[];
  testQuestions: Question[];
  advancedTestQuestions: Question[];
  topicProgress: TopicProgress | null;
  allowManualComplete: boolean;
  defaultLanguageName: string;
  defaultLanguageVersion: string;
}

const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

// ...
function ReviewCodeBlock({ result }: { result: TestResult }) {
    const isCorrect = result.isCorrect;
    return (
        <div className="space-y-6">
            {/* --- ADD THIS SECTION --- */}
            <div
              className={`flex items-start gap-3 rounded-lg p-4 text-sm
                ${isCorrect ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'} `}
            >
              {isCorrect ? <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5 text-green-600" /> : <XCircle className="h-5 w-5 flex-shrink-0 mt-0.5 text-red-600" />}
              <div>
                <p className="font-bold text-base">{isCorrect ? 'Correct!' : 'Incorrect.'}</p>
              </div>
            </div>
            {/* --- END OF ADDED SECTION --- */}

            <p className="font-medium whitespace-pre-wrap">{result.question.question_text}</p>
            <div>
                <p className="text-sm font-semibold text-red-600 mb-2">Your Submission:</p>
                <div className="rounded-md overflow-hidden border">
                    <SyntaxHighlighter language="python" style={materialDark} customStyle={{ margin: 0 }}>
                        {result.userAnswer || '// You did not submit any code.'}
                    </SyntaxHighlighter>
                </div>
            </div>
            <div>
                <p className="text-sm font-semibold text-green-600 mb-2">Correct Solution:</p>
                 <div className="rounded-md overflow-hidden border">
                    <SyntaxHighlighter language="python" style={materialDark} customStyle={{ margin: 0 }}>
                        {result.question.correct_answer}
                    </SyntaxHighlighter>
                </div>
            </div>
            {result.question.explanation && (
                <div className="mt-4 p-4 bg-muted/50 rounded-md">
                    <p className="font-bold text-sm">Explanation</p>
                    <p className="text-sm mt-1 italic">{result.question.explanation}</p>
                </div>
            )}
        </div>
    )
}
// ...

export default function TopicActions({
  topic,
  topicId,
  assignmentQuestions,
  testQuestions,
  advancedTestQuestions,
  topicProgress,
  allowManualComplete,
  defaultLanguageName, // <-- ADD THIS
  defaultLanguageVersion, // <-- ADD THIS
}: TopicActionsProps) {
  const router = useRouter();
  const [activeModal, setActiveModal] = useState<'assignment' | 'basic' | 'advanced' | null>(null);
  const [testStage, setTestStage] = useState<'progress' | 'results'>('progress');
  const [resultsView, setResultsView] = useState<'summary' | 'review'>('summary');
  const [reviewIndex, setReviewIndex] = useState(0);
  const [resetAlert, setResetAlert] = useState<{ open: boolean; type: TestType | null }>({ open: false, type: null });
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [testReport, setTestReport] = useState<TestReport | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const isTopicCompleted = topicProgress?.level === 'completed' || topicProgress?.level === 'advanced_completed';

  const currentQuestions: Question[] = useMemo(() => {
    if (activeModal === 'assignment') return assignmentQuestions;
    if (activeModal === 'basic') return testQuestions;
    if (activeModal === 'advanced') return advancedTestQuestions;
    return [];
  }, [activeModal, assignmentQuestions, testQuestions, advancedTestQuestions]);
  
  const currentQuestion = currentQuestions[currentQuestionIndex];
  const incorrectResultIndexes = useMemo(() => 
    testReport?.results.map((r, i) => r.isCorrect ? -1 : i).filter(i => i !== -1) || [],
  [testReport]);

  const handleGradeSubmission = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    const timeLimit = activeModal === 'basic' ? 15 * 60 : (activeModal === 'advanced' ? 20 * 60 : 0);
    const timeTaken = timeLimit - timeLeft;

    const promise = fetch('/api/grade-submission', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topicId, testType: activeModal, answers, timeTaken }),
    });

    toast.promise(promise, {
      loading: 'Grading your answers...',
      success: async (res) => {
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Grading failed.');
        }
        const report: TestReport = await res.json();
        setTestReport(report);
        setTestStage('results');
        setResultsView('summary');
        setReviewIndex(0);

        if (report.xpAwarded > 0) {
            toast.success(`+${report.xpAwarded} XP Earned!`);
        }
        
        if (activeModal !== 'assignment') {
            router.refresh();
        }
        return report.passed ? 'Excellent work, you passed!' : "Let's review your mistakes.";
      },
      error: (err) => `Grading failed: ${err.message || 'Please try again.'}`,
      finally: () => setIsSubmitting(false),
    });
  }, [isSubmitting, activeModal, timeLeft, answers, topicId, router]);

  useEffect(() => {
    if (testStage !== 'progress' || (activeModal !== 'basic' && activeModal !== 'advanced')) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleGradeSubmission();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [testStage, activeModal, handleGradeSubmission]);

  const openModal = (type: 'assignment' | 'basic' | 'advanced') => {
    const timeLimit = type === 'basic' ? 15 * 60 : 20 * 60;
    setTimeLeft(timeLimit);
    setActiveModal(type);
  };
  
  const closeModal = () => {
    setActiveModal(null);
    setTimeout(() => {
        setCurrentQuestionIndex(0);
        setAnswers({});
        setTestStage('progress');
        setResultsView('summary');
        setTestReport(null);
        setIsSubmitting(false);
    }, 300);
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleMarkAssignmentComplete = async () => {
    setIsSubmitting(true);
    try {
      await fetch('/api/progress/assignment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topicId }) });
      toast.success("Assignment marked complete!");
      closeModal();
      router.refresh();
    } catch { // FIX: Prefix unused variable
      toast.error("Failed to save progress.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const findNextMistake = () => {
    const nextMistakeIndex = incorrectResultIndexes.find(i => i > reviewIndex);
    setReviewIndex(nextMistakeIndex !== undefined ? nextMistakeIndex : reviewIndex);
  };

  const handleTryAgain = () => {
      const currentTestType = activeModal;
      if (!currentTestType || currentTestType === 'assignment') return;
      closeModal();
      setTimeout(() => openModal(currentTestType), 350);
  };

  
  const handleMarkComplete = async () => {
    setIsMarkingComplete(true);
    const promise = fetch('/api/progress/mark-complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topicId }),
    });

    toast.promise(promise, {
      loading: 'Marking topic as complete...',
      success: async (res) => {
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Failed to mark complete.');
        }
        router.refresh(); // Refresh page data to update UI state
        return 'Topic marked as complete! +5 XP ✨';
      },
      error: (err) => `Error: ${err.message || 'Could not mark complete.'}`,
      finally: () => setIsMarkingComplete(false),
    });
  }; 
 
  return (
    <>
      <Toaster richColors position="top-center" />
      <div className="mt-8 rounded-lg border bg-background p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Your Next Step</h2>
        <p className="mt-2 text-muted-foreground">
          {allowManualComplete && !topic.has_assignment && !topic.has_test
           ? "You can mark this topic as complete when you feel ready."
           : "Complete the assignment, then pass the test to master this topic."}
        </p>
        <div className="mt-4 flex flex-col sm:flex-row gap-4 items-start"> {/* Use items-start for alignment */}
          {/* Conditionally render Assignment/Test buttons OR Mark Complete button */}
          {topic.has_assignment || topic.has_test ? (
            // Show Assignment/Test buttons if applicable
            <>
              {topic.has_assignment && (
                 <Button variant="secondary" onClick={() => openModal('assignment')} disabled={isTopicCompleted}>
                     {topicProgress?.assignment_completed || isTopicCompleted ? 'Assignment Done ✓' : '1. Start Assignment'}
                 </Button>
              )}
              {topic.has_test && (
                  <Button
                      onClick={() => isTopicCompleted ? setResetAlert({ open: true, type: 'basic' }) : openModal('basic')}
                      variant="default"
                      disabled={ (topic.has_assignment && !topicProgress?.assignment_completed && !isTopicCompleted) }
                  >
                      {isTopicCompleted ? 'Basic Test Passed ✓' : (topic.has_assignment ? '2. ' : '') + 'Take Basic Test'}
                  </Button>
              )}
              {topic.has_test && (
                  <Button
                    onClick={() => topicProgress?.level === 'advanced_completed' ? setResetAlert({ open: true, type: 'advanced' }) : openModal('advanced')}
                    variant="outline"
                    disabled={topicProgress?.level !== 'completed' && topicProgress?.level !== 'advanced_completed'}
                 >
                    <ShieldCheck className="mr-2 h-4 w-4"/>
                    {topicProgress?.level === 'advanced_completed' ? 'Advanced Test Passed ✓' : (topic.has_assignment ? '3. ' : '2. ') + 'Take Advanced Test'}
                 </Button>
              )}
            </>
          ) : allowManualComplete ? (
            // Otherwise, if manual completion is allowed, show the Mark Complete button
            <Button
              variant="default"
              onClick={handleMarkComplete}
              disabled={isMarkingComplete || isTopicCompleted}
            >
              {isMarkingComplete && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isTopicCompleted ? (
                <>
                  <Check className="mr-2 h-4 w-4" /> Completed
                </>
              ): (
                 'Mark as Complete'
              )}
            </Button>
          ) : null /* Render nothing if no actions are available */ }
        </div>
        
        </div>
      

      <Dialog open={!!activeModal} onOpenChange={(isOpen) => { if (!isOpen) closeModal(); }}>
        <DialogContent className="max-w-5xl h-[90vh] flex flex-col">
           {testStage === 'progress' && (
            <>
              <DialogHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <DialogTitle className="capitalize">{activeModal} {activeModal !== 'assignment' && 'Test'}: {topic.title}</DialogTitle>
                    <DialogDescription>
                        {currentQuestions.length > 0 ? `Question ${currentQuestionIndex + 1} of ${currentQuestions.length}` : 'No questions for this module yet.'}
                    </DialogDescription>
                  </div>
                  {(activeModal === 'basic' || activeModal === 'advanced') && (
                    <div className="flex items-center gap-2 font-mono text-lg font-semibold bg-muted px-3 py-1 rounded-md">
                      <Timer className="h-5 w-5" />
                      {formatTime(timeLeft)}
                    </div>
                  )}
                </div>
              </DialogHeader>
              <div className="flex-1 overflow-y-auto p-1 pr-4">
                {currentQuestion ? (
                    currentQuestion.question_type === 'theory' ? (
                        <TheoryQuestion
                            key={currentQuestion.id} // Add key here
                            question={currentQuestion} 
                            userAnswer={answers[currentQuestion.id] || null} 
                            onAnswerChange={(answer) => handleAnswerChange(currentQuestion.id, answer)} 
                            isSubmitted={false} 
                            isCorrect={null} 
                        />
    ) : (
                        <InteractiveCodingQuestion
                            key={currentQuestion.id} // And add key here
                            questionText={currentQuestion.question_text} 
                           initialCode={answers[currentQuestion.id] || currentQuestion.code_stub || ''} 
                            onCodeChange={(code) => handleAnswerChange(currentQuestion.id, code)}
                            // --- START FIX ---
                            languageName={currentQuestion.languages?.name || defaultLanguageName}
                            languageVersion={currentQuestion.languages?.version || defaultLanguageVersion}
                            // --- END FIX ---
                        />
                    )
) : <div className="flex h-full items-center justify-center"><p className="text-muted-foreground">Loading question...</p></div>}
              </div>
              <DialogFooter className="justify-between border-t pt-4">
                <Button variant="outline" onClick={() => setCurrentQuestionIndex(p => p - 1)} disabled={currentQuestionIndex === 0}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                {currentQuestionIndex < currentQuestions.length - 1 ? (
                  <Button onClick={() => setCurrentQuestionIndex(p => p + 1)}>
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={handleGradeSubmission} className="bg-green-600 hover:bg-green-700" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (activeModal === 'assignment' ? 'Check Answers' : 'Finish & Grade')}
                  </Button>
                )}
              </DialogFooter>
            </>
          )}

          {testStage === 'results' && testReport && (
            resultsView === 'summary' ? (
              <>
                <DialogHeader className="text-center shrink-0 m-auto space-y-4">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}>
                    {testReport.passed ? <CheckCircle className="h-20 w-20 text-green-500 mx-auto" /> : <XCircle className="h-20 w-20 text-red-500 mx-auto" />}
                  </motion.div>
                  <DialogTitle className="text-3xl font-bold">{testReport.passed ? "You Passed!" : "Needs Improvement"}</DialogTitle>
                  <div className="flex justify-center items-center gap-8 py-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">SCORE</p>
                      <p className="text-5xl font-bold">{testReport.score}%</p>
                    </div>
                    {activeModal !== 'assignment' && (
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">TIME TAKEN</p>
                        <p className="text-5xl font-bold">{formatTime(testReport.timeTaken)}</p>
                      </div>
                    )}
                  </div>
                  {testReport.xpAwarded > 0 && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex items-center justify-center gap-2 text-yellow-500 font-semibold text-lg">
                      <Award /> +{testReport.xpAwarded} XP Awarded!
                    </motion.div>
                  )}

                  {/* --- 3. ADD THIS NEW BLOCK --- */}
                  {testReport.dailyGoalCompleted && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="flex items-center justify-center gap-2 text-green-500 font-semibold text-lg">
                      <CheckCircle /> Daily Goal Complete! +5 XP
                    </motion.div>
                  )}
                  
                </DialogHeader>
                <DialogFooter className="justify-center border-t pt-4">
                  {!testReport.passed && activeModal !== 'assignment' && (
                      <Button variant="secondary" onClick={handleTryAgain}>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Try Again
                      </Button>
                  )}
                  <Button variant="outline" onClick={() => setResultsView('review')}><BookOpen className="mr-2 h-4 w-4" /> Review Answers</Button>
                  {activeModal === 'assignment' ? (
                     <Button onClick={handleMarkAssignmentComplete} disabled={isSubmitting}>Mark Complete</Button>
                  ) : (
                     <Button onClick={closeModal}>Close</Button>
                  )}
                </DialogFooter>
              </>
            ) : (
              <>
                <DialogHeader>
                  <DialogTitle>Review Your Answers</DialogTitle>
                  <DialogDescription>Question {reviewIndex + 1} of {testReport.results.length}</DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto p-4 border-t mt-2">
                  {testReport.results[reviewIndex] && (
                    testReport.results[reviewIndex].question.question_type === 'theory' ? (
                      <TheoryQuestion
                          question={testReport.results[reviewIndex].question}
                          userAnswer={testReport.results[reviewIndex].userAnswer}
                          onAnswerChange={() => {}}
                          isSubmitted={true}
                          isCorrect={testReport.results[reviewIndex].isCorrect}
                      />
                    ) : (
                      <ReviewCodeBlock result={testReport.results[reviewIndex]} />
                    )
                  )}
                </div>
                <DialogFooter className="justify-between border-t pt-4">
                  <Button variant="ghost" onClick={() => setResultsView('summary')}>Back to Summary</Button>
                  <div className='flex gap-2'>
                    <Button variant="outline" onClick={() => setReviewIndex(p => p - 1)} disabled={reviewIndex === 0}>Previous</Button>
                    <Button variant="secondary" onClick={findNextMistake} disabled={reviewIndex >= (incorrectResultIndexes.at(-1) ?? -1) || incorrectResultIndexes.length === 0}>
                      Next Mistake <SkipForward className="ml-2 h-4 w-4"/>
                    </Button>
                    <Button onClick={() => setReviewIndex(p => p + 1)} disabled={reviewIndex === testReport.results.length - 1}>Next</Button>
                  </div>
                </DialogFooter>
              </>
            )
          )}
        </DialogContent>
      </Dialog>
      
      {/* --- FIX: ADDED MISSING ALERTDIALOG FOR RESETTING TESTS --- */}
      <AlertDialog open={resetAlert.open} onOpenChange={(isOpen) => setResetAlert({ ...resetAlert, open: isOpen })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to retake this test?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will reset your previous score for this test, allowing you to try again for a better score and mastery level.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
                // Add your logic for handleResetAndRetake here if it's not already implemented
                // For now, it just opens the modal again
                setResetAlert({ open: false, type: null });
                if (resetAlert.type) {
                    openModal(resetAlert.type);
                }
            }}>
              Yes, Retake Test
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}