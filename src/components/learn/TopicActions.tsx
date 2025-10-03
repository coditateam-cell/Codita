// src/components/learn/TopicActions.tsx (Corrected)
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TheoryQuestion from './TheoryQuestion';
import CodingQuestion from './CodingQuestion';
import { Toaster, toast } from 'sonner';
import { Loader2 } from 'lucide-react';

// Type definitions
type Question = { id: string; question_type: 'theory' | 'coding'; question_text: string; options: { [key: string]: string }; correct_answer: string; explanation: string; code_stub?: string | null; };
type TopicProgress = { assignment_completed?: boolean; level?: string | null; };

interface TopicActionsProps {
  topicId: string;
  assignmentQuestions: Question[];
  testQuestions: Question[];
  topicProgress: TopicProgress | null;
}

export default function TopicActions({ topicId, assignmentQuestions, testQuestions, topicProgress }: TopicActionsProps) {
  const router = useRouter();

  // State for Assignment
  const [isAssignmentOpen, setIsAssignmentOpen] = useState(false);
  const [isSubmittingAssignment, setIsSubmittingAssignment] = useState(false);
  const [isAssignmentSubmitted, setIsAssignmentSubmitted] = useState(false);

  const [theoryAnswers, setTheoryAnswers] = useState<{ [key: string]: string }>({});
  const [codingAnswers, setCodingAnswers] = useState<{ [key: string]: string }>({});
  
  const theoryQuestions = assignmentQuestions.filter(q => q.question_type === 'theory');
  const codingQuestions = assignmentQuestions.filter(q => q.question_type === 'coding');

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
        toast.error("Please answer all theory questions before submitting.");
        return;
    }
    setIsAssignmentSubmitted(true);
    toast.info("Answers checked! Review your feedback.");
  };
  
  const handleMarkAssignmentComplete = async () => {
    setIsSubmittingAssignment(true);
    try {
      const response = await fetch('/api/progress/assignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId }),
      });

      if (!response.ok) throw new Error("Failed to save progress.");

      toast.success("Assignment marked as complete! You can now take the test.");
      setIsAssignmentOpen(false);
      router.refresh();
    } catch (error) {
      toast.error("An error occurred while saving your progress.");
    } finally {
      setIsSubmittingAssignment(false);
    }
  };


  return (
    <>
      <Toaster richColors />
      <div className="mt-8 rounded-lg border bg-white p-6">
        <h2 className="text-xl font-semibold">Test Your Knowledge</h2>
        <p className="mt-2 text-gray-500">First, complete the assignment for practice. Then, pass the test to mark the topic as complete.</p>
        <div className="mt-4 flex gap-4">
          
          <Dialog open={isAssignmentOpen} onOpenChange={setIsAssignmentOpen}>
            <DialogTrigger asChild>
                <Button variant="default" disabled={topicProgress?.assignment_completed}>
                    {topicProgress?.assignment_completed ? 'Assignment Completed' : 'Start Assignment'}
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
                            // Simple check for demonstration in assignments
                            isCorrect={isAssignmentSubmitted ? (codingAnswers[q.id] || '').includes(q.correct_answer) : null}
                        />
                    ))}
                </TabsContent>
              </Tabs>
              <DialogFooter className="border-t pt-4">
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

          <Button variant="outline" disabled>
            Take Basic Test
          </Button>

        </div>
      </div>
    </>
  );
}