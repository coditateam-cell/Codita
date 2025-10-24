// src/components/practice/ActiveTestSession.tsx
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import TheoryQuestion from '@/components/learn/TheoryQuestion';
import InteractiveCodingQuestion from '@/components/learn/InteractiveCodingQuestion';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Loader2, ArrowLeft, ArrowRight, RefreshCw, CheckCircle, XCircle, Timer, BookOpen, SkipForward, Award } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// --- Type Definitions ---
type Question = { id: string; topic_id: string; question_type: 'theory' | 'coding'; question_text: string; options: { [key: string]: string }; correct_answer: string; explanation: string; code_stub?: string | null; };
type TestResult = { question: Question; userAnswer: string; isCorrect: boolean; userOutput?: string; };
type TestReport = { score: number; timeTaken: number; xpAwarded: number; passed: boolean; results: TestResult[]; };

interface ActiveTestSessionProps {
  questions: Question[];
  onFinish: () => void; // Callback to return to the settings screen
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
            {!result.isCorrect && (
                <div>
                    <p className="text-sm font-semibold text-orange-500 mb-2">Your Output:</p>
                    <pre className="p-3 rounded-md bg-gray-900 text-white text-xs whitespace-pre-wrap">{result.userOutput || '(No output)'}</pre>
                </div>
            )}
            <div>
                <p className="text-sm font-semibold text-red-600 mb-2">Your Submission:</p>
                <div className="rounded-md overflow-hidden border"><SyntaxHighlighter language="python" style={materialDark} customStyle={{ margin: 0 }}>{result.userAnswer || '// No code submitted.'}</SyntaxHighlighter></div>
            </div>
            <div>
                <p className="text-sm font-semibold text-green-600 mb-2">Correct Solution:</p>
                 <div className="rounded-md overflow-hidden border"><SyntaxHighlighter language="python" style={materialDark} customStyle={{ margin: 0 }}>{result.question.correct_answer}</SyntaxHighlighter></div>
            </div>
            {result.question.explanation && (<div className="mt-4 p-4 bg-muted/50 rounded-md"><p className="font-bold text-sm">Explanation</p><p className="text-sm mt-1 italic">{result.question.explanation}</p></div>)}
        </div>
    );
}
// ...

export default function ActiveTestSession({ questions, onFinish }: ActiveTestSessionProps) {
  const [testStage, setTestStage] = useState<'progress' | 'results'>('progress');
  const [resultsView, setResultsView] = useState<'summary' | 'review'>('summary');
  const [reviewIndex, setReviewIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [testReport, setTestReport] = useState<TestReport | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20 * 60); // Default 20 minutes for custom tests

  const currentQuestion = questions[currentQuestionIndex];
  const incorrectResultIndexes = useMemo(() => testReport?.results.map((r, i) => r.isCorrect ? -1 : i).filter(i => i !== -1) || [], [testReport]);

  const handleGradeSubmission = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    
    const timeTaken = (20 * 60) - timeLeft;

    const allQuestionIds = questions.map(q => q.id);
    // We use a generic 'custom' test type. The topicId of the first question is a good proxy.
    const promise = fetch('/api/grade-custom-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionIds: allQuestionIds, // <-- SEND ALL IDs
        answers,
        timeTaken
        // topicId is no longer needed here as it's a custom mix
        // testType is implicitly 'custom' by calling this endpoint
      }),
    });

    toast.promise(promise, {
      loading: 'Grading your test...',
      success: async (res) => {
        if (!res.ok) { const err = await res.json(); throw new Error(err.error); }
        const report: TestReport = await res.json();
        setTestReport(report);
        setTestStage('results');
        setResultsView('summary');
        return report.passed ? 'Congratulations, you passed!' : "Let's review your answers.";
      },
      error: (err) => `Grading failed: ${err.message}`,
      finally: () => setIsSubmitting(false),
    });
  }, [isSubmitting, timeLeft, answers, questions]);

  useEffect(() => {
    if (testStage !== 'progress') return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timer); handleGradeSubmission(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [testStage, handleGradeSubmission]);

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const findNextMistake = () => {
    const nextMistakeIndex = incorrectResultIndexes.find(i => i > reviewIndex);
    setReviewIndex(nextMistakeIndex !== undefined ? nextMistakeIndex : reviewIndex);
  };

  if (testStage === 'results' && testReport) {
    return (
        <Dialog open={true} onOpenChange={() => {}}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
                 {resultsView === 'summary' ? (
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
                                <div className="text-center">
                                    <p className="text-sm text-muted-foreground">TIME TAKEN</p>
                                    <p className="text-5xl font-bold">{formatTime(testReport.timeTaken)}</p>
                                </div>
                            </div>
                            {testReport.xpAwarded > 0 && (
                                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex items-center justify-center gap-2 text-yellow-500 font-semibold text-lg">
                                    <Award /> +{testReport.xpAwarded} XP Awarded!
                                </motion.div>
                            )}
                        </DialogHeader>
                        <DialogFooter className="justify-center border-t pt-4">
                            {!testReport.passed && (<Button variant="secondary" onClick={onFinish}><RefreshCw className="mr-2 h-4 w-4" /> Try a New Test</Button>)}
                            <Button variant="outline" onClick={() => setResultsView('review')}><BookOpen className="mr-2 h-4 w-4" /> Review Answers</Button>
                            <Button onClick={onFinish}>Done</Button>
                        </DialogFooter>
                    </>
                 ) : (
                    <>
                        <DialogHeader>
                          <DialogTitle>Review Your Answers</DialogTitle>
                          <DialogDescription>Question {reviewIndex + 1} of {testReport.results.length}</DialogDescription>
                        </DialogHeader>
                        <div className="flex-1 overflow-y-auto p-4 border-t mt-2">
                            {testReport.results[reviewIndex].question.question_type === 'theory' ? (
                                <TheoryQuestion question={testReport.results[reviewIndex].question} userAnswer={testReport.results[reviewIndex].userAnswer} onAnswerChange={() => {}} isSubmitted={true} isCorrect={testReport.results[reviewIndex].isCorrect} />
                            ) : (
                                <ReviewCodeBlock result={testReport.results[reviewIndex]} />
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
                 )}
            </DialogContent>
        </Dialog>
    );
  }

  return (
    <Card className="animate-in fade-in-50">
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                <CardTitle>Custom Test</CardTitle>
                <CardDescription>Question {currentQuestionIndex + 1} of {questions.length}</CardDescription>
            </div>
            <div className="flex items-center gap-2 font-mono text-lg font-semibold bg-muted px-3 py-1 rounded-md">
                <Timer className="h-5 w-5" />
                {formatTime(timeLeft)}
            </div>
        </div>
      </CardHeader>
      <CardContent>
        {currentQuestion.question_type === 'theory' ? (
          <TheoryQuestion
            // *** ADD KEY PROP HERE ***
            key={currentQuestion.id}
            question={currentQuestion}
            userAnswer={answers[currentQuestion.id] || null}
            onAnswerChange={(answer) => handleAnswerChange(currentQuestion.id, answer)}
            isSubmitted={false}
            isCorrect={null}
          />
        ) : (
          <InteractiveCodingQuestion
            // *** ADD KEY PROP HERE ***
            key={currentQuestion.id}
            questionText={currentQuestion.question_text}
            initialCode={answers[currentQuestion.id] || currentQuestion.code_stub || ''}
            onCodeChange={(code) => handleAnswerChange(currentQuestion.id, code)}
          />
        )}
        <div className="flex justify-between mt-6 border-t pt-4">
            <Button variant="outline" onClick={() => setCurrentQuestionIndex(p => p - 1)} disabled={currentQuestionIndex === 0}><ArrowLeft className="mr-2 h-4 w-4" />Previous</Button>
            {currentQuestionIndex < questions.length - 1 ? (
              <Button onClick={() => setCurrentQuestionIndex(p => p + 1)}>Next <ArrowRight className="ml-2 h-4 w-4"/></Button>
            ) : (
              <Button onClick={handleGradeSubmission} className="bg-green-600 hover:bg-green-700" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Finish & Grade Test'}
              </Button>
            )}
        </div>
      </CardContent>
    </Card>
  );
}