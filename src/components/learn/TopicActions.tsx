// src/components/learn/TopicActions.tsx (Updated)
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TheoryQuestion from './TheoryQuestion';
import CodingQuestion from './CodingQuestion';
import { Toaster, toast } from 'sonner';
import { Loader2, ArrowLeft, ArrowRight, PartyPopper, RefreshCw } from 'lucide-react';

// Type definitions
type Question = { id: string; question_type: 'theory' | 'coding'; question_text: string; options: { [key: string]: string }; correct_answer: string; explanation: string; code_stub?: string | null; };
type TopicProgress = { assignment_completed?: boolean; level?: string | null; };

interface TopicActionsProps {
  topic: { id: string; title: string; };
  topicId: string;
  assignmentQuestions: Question[];
  testQuestions: Question[];
  topicProgress: TopicProgress | null;
}

export default function TopicActions({ topic, topicId, assignmentQuestions, testQuestions, topicProgress }: TopicActionsProps) {
  const router = useRouter();

  // --- Assignment State ---
  const [isAssignmentOpen, setIsAssignmentOpen] = useState(false);
  const [isSubmittingAssignment, setIsSubmittingAssignment] = useState(false);
  const [isAssignmentSubmitted, setIsAssignmentSubmitted] = useState(false);
  const [theoryAnswers, setTheoryAnswers] = useState<{ [key: string]: string }>({});
  const [codingAnswers, setCodingAnswers] = useState<{ [key: string]: string }>({});
  
  const theoryQuestions = assignmentQuestions.filter(q => q.question_type === 'theory');
  const codingQuestions = assignmentQuestions.filter(q => q.question_type === 'coding');

  // --- Test State ---
  const [isTestOpen, setIsTestOpen] = useState(false);
  const [testStage, setTestStage] = useState<'progress' | 'results'>('progress');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [testAnswers, setTestAnswers] = useState<{ [key: string]: string }>({});
  const [testScore, setTestScore] = useState(0);
  const [isGrading, setIsGrading] = useState(false); // Used for grading loading state
  const [isSavingProgress, setIsSavingProgress] = useState(false);

  // --- Assignment Handlers ---
  const handleTheoryAnswerChange = (questionId: string, selectedOption: string) => {
    setTheoryAnswers(prev => ({ ...prev, [questionId]: selectedOption }));
    if (isAssignmentSubmitted) setIsAssignmentSubmitted(false);
  };
  const handleCodingAnswerChange = (questionId: string, code: string) => {
    setCodingAnswers(prev => ({ ...prev, [questionId]: code }));
    if (isAssignmentSubmitted) setIsAssignmentSubmitted(false);
  };

  const checkAssignmentAnswers = () => {
    if (Object.keys(theoryAnswers).length < theoryQuestions.length) {
        toast.error("Please scroll down and answer all theory questions before checking.");
        return;
    }
     if (Object.keys(codingAnswers).length < codingQuestions.length) {
        toast.error("Please attempt all programming questions before checking.");
        return;
    }
    setIsAssignmentSubmitted(true);
    toast.info("Answers checked! Review your feedback below.");
  };

  const handleSolveAgain = () => {
    setTheoryAnswers({});
    setCodingAnswers({});
    setIsAssignmentSubmitted(false);
    toast.info("Assignment has been reset.");
  };
  
  const handleMarkAssignmentComplete = async () => {
    setIsSubmittingAssignment(true);
    try {
      await fetch('/api/progress/assignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId }),
      });
      toast.success("Assignment marked complete!");
      setIsAssignmentOpen(false);
      router.refresh();
    } catch (error) {
      toast.error("Failed to save progress.");
    } finally {
      setIsSubmittingAssignment(false);
    }
  };

  // --- Test Handlers ---
  const handleTestAnswerChange = (answer: string) => {
    const questionId = testQuestions[currentQuestionIndex].id;
    setTestAnswers(prev => ({...prev, [questionId]: answer}));
  };

  const handleGradeTest = async () => {
    setIsGrading(true);
    let correctCount = 0;

    for (const q of testQuestions) {
      const userAnswer = testAnswers[q.id];
      if (!userAnswer) continue;

      if (q.question_type === 'theory') {
        if (userAnswer === q.correct_answer) {
          correctCount++;
        }
      } else if (q.question_type === 'coding') {
        try {
          const response = await fetch('/api/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: userAnswer, language: 'python' }),
          });
          const data = await response.json();
          if (response.ok && data.output?.trim() === q.correct_answer.trim()) {
            correctCount++;
          }
        } catch (error) {
          console.error(`Error executing code for question ${q.id}:`, error);
        }
      }
    }
    
    const score = Math.round((correctCount / testQuestions.length) * 100);
    setTestScore(score);
    setTestStage('results');
    setIsGrading(false);

    if (score >= 80) {
        setIsSavingProgress(true);
        try {
            await fetch('/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topicId, level: 'completed' }),
            });
            toast.success("Congratulations! Topic marked as complete.");
            router.refresh();
        } catch (error) {
            toast.error("Failed to save your mastery level.");
        } finally {
            setIsSavingProgress(false);
        }
    }
  };
  
  const resetTest = () => {
      setIsTestOpen(false);
      setTimeout(() => {
        setCurrentQuestionIndex(0);
        setTestAnswers({});
        setTestScore(0);
        setTestStage('progress');
      }, 300);
  };

  const currentQuestion = testQuestions[currentQuestionIndex];

  return (
    <>
      <Toaster richColors />
      <div className="mt-8 rounded-lg border bg-background p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Your Next Step</h2>
        <p className="mt-2 text-muted-foreground">Complete the assignment, then pass the test to master this topic.</p>
        <div className="mt-4 flex flex-col sm:flex-row gap-4">
          
          {/* Assignment Dialog */}
          <Dialog open={isAssignmentOpen} onOpenChange={setIsAssignmentOpen}>
            <DialogTrigger asChild>
                <Button variant="secondary">
                    {topicProgress?.assignment_completed ? 'Assignment Done ✓' : '1. Start Assignment'}
                </Button>
            </DialogTrigger>
             <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
              <DialogHeader>
                <DialogTitle>Assignment</DialogTitle>
                <DialogDescription>
                  Practice what you've learned. Check your answers, then mark as complete.
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="theory" className="flex-1 flex flex-col overflow-hidden">
                <TabsList className="w-full grid grid-cols-2">
                  <TabsTrigger value="theory">Theory ({theoryQuestions.length})</TabsTrigger>
                  <TabsTrigger value="programs">Programs ({codingQuestions.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="theory" className="flex-1 overflow-y-auto p-4">
                  {theoryQuestions.map(q => (
                    <TheoryQuestion 
                        key={q.id}
                        question={q}
                        userAnswer={theoryAnswers[q.id] || null}
                        onAnswerChange={(answer) => handleTheoryAnswerChange(q.id, answer)}
                        isSubmitted={isAssignmentSubmitted}
                        isCorrect={isAssignmentSubmitted ? theoryAnswers[q.id] === q.correct_answer : null}
                    />
                  ))}
                </TabsContent>
                <TabsContent value="programs" className="flex-1 overflow-y-auto p-4">
                    {codingQuestions.map(q => (
                        <CodingQuestion
                            key={q.id}
                            question={q}
                            userCode={codingAnswers[q.id] || q.code_stub || ''}
                            onCodeChange={(code) => handleCodingAnswerChange(q.id, code)}
                            isSubmitted={isAssignmentSubmitted}
                            isCorrect={isAssignmentSubmitted ? (codingAnswers[q.id] || '').includes(q.correct_answer) : null}
                        />
                    ))}
                </TabsContent>
              </Tabs>
              <DialogFooter className="border-t pt-4 justify-between">
                  {topicProgress?.assignment_completed && (
                    <Button variant="outline" onClick={handleSolveAgain}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Solve Again
                    </Button>
                  )}
                  {isAssignmentSubmitted ? (
                      <Button onClick={handleMarkAssignmentComplete} disabled={isSubmittingAssignment} className="bg-green-600 hover:bg-green-700">
                          {isSubmittingAssignment && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Mark as Complete & Close
                      </Button>
                  ) : (
                      <Button onClick={checkAssignmentAnswers}>Check Answers</Button>
                  )}
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Test Dialog */}
          <Dialog open={isTestOpen} onOpenChange={setIsTestOpen}>
            <DialogTrigger asChild>
                <Button variant="default" disabled={!topicProgress?.assignment_completed || topicProgress?.level === 'completed' || testQuestions.length === 0}>
    {topicProgress?.level === 'completed' ? 'Test Passed ✓' : (testQuestions.length > 0 ? '2. Take Basic Test' : 'Test Not Available')}
</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
    {testQuestions.length === 0 ? (
        <div className="text-center p-8">
            <DialogHeader>
                <DialogTitle>Test Not Available</DialogTitle>
                <DialogDescription>
                    There are no questions assigned to this test yet. Please check back later.
                </DialogDescription>
            </DialogHeader>
        </div>
    ) : testStage === 'progress' ? (
        <>
            <DialogHeader>
                            <DialogTitle>Basic Test: {topic.title}</DialogTitle>
                            <DialogDescription>
                                Question {currentQuestionIndex + 1} of {testQuestions.length}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                            {currentQuestion?.question_type === 'theory' ? (
                                <TheoryQuestion
                                    key={currentQuestion.id}
                                    question={currentQuestion}
                                    userAnswer={testAnswers[currentQuestion.id] || null}
                                    onAnswerChange={handleTestAnswerChange}
                                    isSubmitted={false}
                                    isCorrect={null}
                                />
                            ) : (
                                <CodingQuestion
                                    key={currentQuestion.id}
                                    question={currentQuestion}
                                    userCode={testAnswers[currentQuestion.id] || currentQuestion.code_stub || ''}
                                    onCodeChange={handleTestAnswerChange}
                                    isSubmitted={false}
                                    isCorrect={null}
                                />
                            )}
                        </div>
                        <DialogFooter className="justify-between">
                            <Button variant="outline" onClick={() => setCurrentQuestionIndex(p => p - 1)} disabled={currentQuestionIndex === 0}>
                                <ArrowLeft className="mr-2 h-4 w-4"/> Previous
                            </Button>
                            {currentQuestionIndex < testQuestions.length - 1 ? (
                                <Button onClick={() => setCurrentQuestionIndex(p => p + 1)}>
                                    Next <ArrowRight className="ml-2 h-4 w-4"/>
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
                    <>
                        <DialogHeader className="text-center">
                            <DialogTitle className="text-2xl">Test Complete!</DialogTitle>
                             <div className="flex justify-center py-4">
                                <PartyPopper className={`h-16 w-16 ${testScore >= 80 ? 'text-green-500' : 'text-red-500'}`} />
                            </div>
                            <p className="text-5xl font-bold my-2">{testScore}%</p>
                            <DialogDescription className="text-base">
                                {testScore >= 80 ? "Great work! You've passed the test and mastered the basics." : "You didn't pass this time. Review the material and try again!"}
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="justify-center">
                           {isSavingProgress ? (
                               <Button disabled><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</Button>
                           ) : (
                               <Button onClick={resetTest}>Close</Button>
                           )}
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
          </Dialog>

        </div>
      </div>
    </>
  );
}