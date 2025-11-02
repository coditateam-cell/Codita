// src/components/practice/PracticeQuestionDialog.tsx
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import TheoryQuestion from '@/components/learn/TheoryQuestion';
import CodingQuestion from '@/components/learn/CodingQuestion';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getPistonLanguage } from '@/lib/utils'; // <-- IMPORT THE HELPER

// 1. FIX THE TYPE: 'topic' -> 'topics' and add language
type Question = {
  id: string;
  question_type: 'theory' | 'coding';
  difficulty: string;
  question_text: string;
  topics: {  // <-- FIX 1: Renamed to 'topics' (plural)
    id: string;
    title: string;
    languages: { name: string } | null; // <-- Add this nested type
  } | null;
  options: { [key: string]: string } | null;
  correct_answer: string;
  explanation: string;
  code_stub?: string | null;
};

interface PracticeQuestionDialogProps {
  question: Question | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAttempt: (questionId: string, isCorrect: boolean) => void;
}

export default function PracticeQuestionDialog({ question, isOpen, onOpenChange, onAttempt }: PracticeQuestionDialogProps) {
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [userOutput, setUserOutput] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const handleTryAgain = () => {
    setUserOutput(null);
    setIsSubmitted(false);
    setIsCorrect(null);
  };

  useEffect(() => {
    if (isOpen && question) {
      setUserAnswer(question.question_type === 'coding' ? question.code_stub || '' : null);
      setUserOutput(null);
      setIsSubmitted(false);
      setIsCorrect(null);
    }
  }, [question, isOpen]);

  // 2. FIX THE 'onCodeChange' TYPE MISMATCH
  const handleCodeChange = (value: string | undefined) => {
    setUserAnswer(value || '');
  };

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
      // 3. FIX THE API CALL: Make it "Language-Aware"
      const languageName = question.topics?.languages?.name;
      const langInfo = languageName ? getPistonLanguage(languageName) : null;

      if (!langInfo) {
        toast.error(`Language "${languageName || 'unknown'}" is not configured.`);
        setIsChecking(false);
        return;
      }

      try {
        const response = await fetch('/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: userAnswer,
            language: langInfo.pistonName,
            version: langInfo.version,
          }),
        });
        
        const data = await response.json();
        // The new API route returns 'stdout' and 'stderr' directly
        const output = (data.stdout || data.stderr || '').trim();
        setUserOutput(data.stdout || data.stderr || '(No output)');
        
        if (!response.ok) throw new Error(output || data.error || data.message);
        
        result = output === question.correct_answer.trim();

      } catch (error: unknown) {
        toast.error(`Execution failed: ${(error instanceof Error ? error.message : String(error))}`);
        setIsChecking(false);
        return;
      }
    }
    
    // ... (rest of your function: saving attempts, setting state, etc.)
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
          {/* 4. FIX THE TITLE: 'topic' -> 'topics' */}
          <DialogTitle>{question.topics?.title || 'Practice Question'}</DialogTitle>
          <DialogDescription>
            {question.question_type === 'theory' ? 'Select the correct option.' : 'Write the code to solve the problem.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-1 pr-4">
          {question.question_type === 'theory' ? (
            <TheoryQuestion
              question={question as any}
              userAnswer={userAnswer}
              onAnswerChange={setUserAnswer}
              isSubmitted={isSubmitted}
              isCorrect={isCorrect}
            />
          ) : (
            <CodingQuestion
              question={question}
              // 5. FIX THE PROP: 'topic' -> 'topics'
              languageName={question.topics?.languages?.name || "python"}
              userCode={userAnswer || ''}
              onCodeChange={handleCodeChange} // <-- Use the wrapper function
              isSubmitted={isSubmitted}
              isCorrect={isCorrect}
              userOutput={userOutput}
              onTryAgain={handleTryAgain}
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