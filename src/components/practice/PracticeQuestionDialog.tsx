// src/components/practice/PracticeQuestionDialog.tsx (Updated)
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import TheoryQuestion from '@/components/learn/TheoryQuestion';
import CodingQuestion from '@/components/learn/CodingQuestion';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type Question = {
    id: string;
    question_type: 'theory' | 'coding';
    difficulty: string;
    question_text: string;
    topic: { id: string, title: string } | null;
    options: { [key: string]: string } | null; // FIX: More specific type
    correct_answer: string;
    explanation: string;
    code_stub?: string | null;
};

interface PracticeQuestionDialogProps {
    question: Question | null;
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onAttempt: (questionId: string, isCorrect: boolean) => void; // New prop
}

export default function PracticeQuestionDialog({ question, isOpen, onOpenChange, onAttempt }: PracticeQuestionDialogProps) {
    const [userAnswer, setUserAnswer] = useState<string | null>(null);
    const [userOutput, setUserOutput] = useState<string | null>(null); // <-- New state for output
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [isChecking, setIsChecking] = useState(false);

    const handleTryAgain = () => {
        setUserOutput(null);
        setIsSubmitted(false);
        setIsCorrect(null);
    };

    // This effect now correctly initializes the state only when a new question is opened.
    useEffect(() => {
        if (isOpen && question) {
            setUserAnswer(question.question_type === 'coding' ? question.code_stub || '' : null);
            setUserOutput(null);
            setIsSubmitted(false);
            setIsCorrect(null);
        }
    }, [question, isOpen]);

    if (!question) {
        return null;
    }

    const handleCheckAnswer = async () => {
        if (userAnswer === null || userAnswer.trim() === '') {
            toast.error("Please provide an answer.");
            return;
        }

        setIsChecking(true);
        let result = false;

        if (question.question_type === 'theory') {
            result = userAnswer === question.correct_answer;
        } else if (question.question_type === 'coding') {
            try {
                const response = await fetch('/api/execute', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code: userAnswer, language: 'python' }),
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error);
                
                const output = data.output?.trim() || '';
                setUserOutput(data.output || '(No output)'); // <-- Store the actual output
                result = output === question.correct_answer.trim();

            } catch (error: unknown) { // FIX: Use unknown or Error
            toast.error(`Execution failed: ${(error instanceof Error ? error.message : String(error))}`);
            setIsChecking(false);
            return;
            }
        }
        
        try {
            await fetch('/api/question-attempts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ questionId: question.id, isCorrect: result })
            });
            onAttempt(question.id, result);
        } catch (error) {
            console.error("Failed to save attempt:", error);
        }

        setIsCorrect(result);
        setIsSubmitted(true);
        setIsChecking(false);
        toast[result ? 'success' : 'error'](result ? 'Correct!' : 'Incorrect.');
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>{question.topic?.title || 'Practice Question'}</DialogTitle>
                    <DialogDescription>
                        {question.question_type === 'theory' ? 'Select the correct option.' : 'Write the code to solve the problem.'}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-1 pr-4">
                    {question.question_type === 'theory' ? (
                        <TheoryQuestion
                            question={question}
                            userAnswer={userAnswer}
                            onAnswerChange={setUserAnswer}
                            isSubmitted={isSubmitted}
                            isCorrect={isCorrect}
                        />
                    ) : (
                        <CodingQuestion
                            question={question}
                            userCode={userAnswer || ''}
                            onCodeChange={setUserAnswer}
                            isSubmitted={isSubmitted}
                            isCorrect={isCorrect}
                            userOutput={userOutput}      // <-- Pass user output
                            onTryAgain={handleTryAgain}     // <-- Pass reset handler
                        />
                    )}
                </div>

                <div className="p-4 border-t flex justify-end">
                    <Button onClick={handleCheckAnswer} disabled={isChecking || isSubmitted}>
                        {isChecking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isChecking ? 'Checking...' : 'Check Answer'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}