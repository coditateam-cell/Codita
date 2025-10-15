// src/components/learn/CodingQuestion.tsx (Updated)
'use client';

import CodeEditor from './CodeEditor';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, RefreshCw } from 'lucide-react';

type Question = {
  id: string;
  question_text: string;
  code_stub?: string | null;
  explanation?: string | null;
  correct_answer: string;
};

interface CodingQuestionProps {
    question: Question;
    userCode: string;
    onCodeChange: (code: string) => void;
    isSubmitted: boolean;
    isCorrect: boolean | null;
    userOutput?: string | null; // <-- New: To show what the user's code produced
    onTryAgain?: () => void; // <-- New: Handler for the "Try Again" button
}

export default function CodingQuestion({ question, userCode, onCodeChange, isSubmitted, isCorrect, userOutput, onTryAgain }: CodingQuestionProps) {
  return (
    <div className="mb-8 pb-6">
      <p className="font-medium whitespace-pre-wrap mb-4">{question.question_text}</p>
      
      <CodeEditor initialCode={userCode} onChange={(value) => onCodeChange(value || '')} />

      {isSubmitted && isCorrect !== null && (
        <div
          className={`mt-6 flex flex-col gap-4 rounded-lg p-4 text-sm
            ${isCorrect ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'} `}
        >
          <div className="flex items-start gap-3">
            {isCorrect ? <CheckCircle2 className="h-5 w-5 flex-shrink-0 mt-0.5 text-green-600" /> : <XCircle className="h-5 w-5 flex-shrink-0 mt-0.5 text-red-600" />}
            <div>
              <p className="font-bold text-base">{isCorrect ? 'Correct!' : 'Incorrect.'}</p>
              {question.explanation && <p className="mt-2 whitespace-pre-wrap">{question.explanation}</p>}
            </div>
          </div>

          {/* --- NEW SECTION FOR INCORRECT ANSWERS --- */}
          {!isCorrect && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-red-200 dark:border-red-800 pt-4">
              <div>
                  <p className="font-semibold mb-2 text-sm">Your Output:</p>
                  <pre className="w-full rounded-md bg-gray-900 p-3 text-xs text-white whitespace-pre-wrap">{userOutput || '(No output)'}</pre>
              </div>
              <div>
                  <p className="font-semibold mb-2 text-sm">Expected Output:</p>
                  <pre className="w-full rounded-md bg-gray-900 p-3 text-xs text-white whitespace-pre-wrap">{question.correct_answer}</pre>
              </div>
            </div>
          )}
          {/* --- END OF NEW SECTION --- */}
          
        </div>
      )}

      {/* --- NEW TRY AGAIN BUTTON --- */}
      {isSubmitted && onTryAgain && (
          <div className="mt-4">
              <Button variant="secondary" onClick={onTryAgain}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Try Again
              </Button>
          </div>
      )}
      {/* --- END OF NEW BUTTON --- */}
    </div>
  );
}