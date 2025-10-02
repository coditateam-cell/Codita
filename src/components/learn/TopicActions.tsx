// src/components/learn/TopicActions.tsx (Updated)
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
  const [assignmentAnswers, setAssignmentAnswers] = useState<{ [key: string]: string }>({});
  
  const theoryQuestions = assignmentQuestions.filter(q => q.question_type === 'theory');
  const codingQuestions = assignmentQuestions.filter(q => q.question_type === 'coding');

  const handleAssignmentAnswerChange = (questionId: string, selectedOption: string) => {
    setAssignmentAnswers(prev => ({ ...prev, [questionId]: selectedOption }));
    // If user changes an answer, reset the "submitted" state to allow re-checking
    if (isAssignmentSubmitted) {
        setIsAssignmentSubmitted(false);
    }
  };

  const checkAssignmentAnswers = () => {
    if (Object.keys(assignmentAnswers).length < theoryQuestions.length) {
        toast.error("Please answer all theory questions before submitting.");
        return;
    }
    setIsAssignmentSubmitted(true);
    // You could add scoring logic here if needed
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
      setIsAssignmentOpen(false); // Close the dialog
      router.refresh(); // Refresh server components to get new progress state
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
          
          {/* Assignment Modal */}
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
                  Practice what you've learned with these theory and coding questions.
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="theory" className="flex-1 flex flex-col overflow-hidden">
                <TabsList className="w-full">
                  <TabsTrigger value="theory" className="flex-1">Theory</TabsTrigger>
                  <TabsTrigger value="programs" className="flex-1">Programs</TabsTrigger>
                </TabsList>
                <TabsContent value="theory" className="flex-1 overflow-y-auto p-4">
                  {theoryQuestions.map(q => (
                    <TheoryQuestion 
                      key={q.id}
                      question={q}
                      userAnswer={assignmentAnswers[q.id] || null}
                      onAnswerChange={handleAssignmentAnswerChange}
                      isSubmitted={isAssignmentSubmitted}
                    />
                  ))}
                </TabsContent>
                <TabsContent value="programs" className="flex-1 overflow-y-auto p-4">
                    {codingQuestions.map(q => (
                        <CodingQuestion key={q.id} question={q} />
                    ))}
                </TabsContent>
              </Tabs>
              <DialogFooter>
                  {isAssignmentSubmitted ? (
                      <Button onClick={handleMarkAssignmentComplete} disabled={isSubmittingAssignment}>
                          {isSubmittingAssignment && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Mark as Complete
                      </Button>
                  ) : (
                      <Button onClick={checkAssignmentAnswers}>Check Answers</Button>
                  )}
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Test Modal (Still disabled, but ready for next step) */}
          <Button variant="outline" disabled>
            Take Basic Test
          </Button>

        </div>
      </div>
    </>
  );
}