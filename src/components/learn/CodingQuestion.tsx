// src/components/learn/CodingQuestion.tsx (Fully Corrected)
'use client';

import CodeEditor from './CodeEditor';
import { CheckCircle2, XCircle } from 'lucide-react';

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
}

export default function CodingQuestion({ question, userCode, onCodeChange, isSubmitted, isCorrect }: CodingQuestionProps) {
  return (
    <div className="mb-8 pb-6">
      <p className="font-medium whitespace-pre-wrap mb-4">{question.question_text}</p>
      
      <CodeEditor initialCode={userCode} onChange={(value) => onCodeChange(value || '')} />

      {isSubmitted && isCorrect !== null && (
        <div
          className={`mt-6 flex items-start gap-3 rounded-lg p-4 text-sm
            ${isCorrect ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'}`}
        >
          {isCorrect ? <CheckCircle2 className="h-5 w-5 flex-shrink-0 mt-0.5 text-green-600" /> : <XCircle className="h-5 w-5 flex-shrink-0 mt-0.5 text-red-600" />}
          <div>
            <p className="font-bold text-base">{isCorrect ? 'Correct!' : 'Incorrect.'}</p>
            {question.explanation && <p className="mt-2 whitespace-pre-wrap">{question.explanation}</p>}
          </div>
        </div>
      )}
    </div>
  );
}