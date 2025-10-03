// src/components/practice/PracticeQuestionDialog.tsx
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import TheoryQuestion from '@/components/learn/TheoryQuestion';
import CodingQuestion from '@/components/learn/CodingQuestion';
import { Button } from '@/components/ui/button';

// Re-defining type here for clarity
type Question = { id: string; question_type: 'theory' | 'coding'; difficulty: string; question_text: string; topic: { id: string, title: string } | null; options: any; correct_answer: string; explanation: string; code_stub?: string | null; };

interface PracticeQuestionDialogProps {
    question: Question | null;
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
}

export default function PracticeQuestionDialog({ question, isOpen, onOpenChange }: PracticeQuestionDialogProps) {
    // This component now manages its own state, which is much more stable.
    const [currentAnswer, setCurrentAnswer] = useState<string | null>(null);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Reset state when the dialog closes or the question changes
    if (!isOpen && (currentAnswer || isSubmitted)) {
        setCurrentAnswer(null);
        setIsSubmitted(false);
    }

    if (!question) {
        return null;
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{question.topic?.title || 'Question'}</DialogTitle>
                </DialogHeader>
                <div className="max-h-[70vh] overflow-y-auto p-4">
                    {question.question_type === 'theory' && (
                        <>
                            <TheoryQuestion 
                                question={question} 
                                userAnswer={currentAnswer} 
                                onAnswerChange={setCurrentAnswer} // This will now work reliably
                                isSubmitted={isSubmitted}
                            />
                            <Button onClick={() => setIsSubmitted(true)} disabled={!currentAnswer}>
                                Check Answer
                            </Button>
                        </>
                    )}
                    {question.question_type === 'coding' && (
                        // We will upgrade this part in the next step
                        <CodingQuestion question={question} />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}