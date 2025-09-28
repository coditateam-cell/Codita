// src/components/learn/TheoryQuestion.tsx (Corrected)
'use client';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { CheckCircle2, XCircle } from 'lucide-react';

type Question = {
  id: string;
  question_text: string;
  options: { [key: string]: string };
  correct_answer: string;
  explanation: string;
};

// This interface defines all the props the component now accepts
interface TheoryQuestionProps {
  question: Question;
  userAnswer: string | null;
  onAnswerChange: (questionId: string, selectedOption: string) => void;
  isSubmitted: boolean;
}

export default function TheoryQuestion({ question, userAnswer, onAnswerChange, isSubmitted }: TheoryQuestionProps) {
  const optionsArray = Object.entries(question.options);
  const isCorrect = userAnswer === question.correct_answer;

  return (
    <div className="mb-8 border-b pb-6">
      <p className="font-medium">{question.question_text}</p>
      
      <RadioGroup
        onValueChange={(value) => onAnswerChange(question.id, value)}
        value={userAnswer || ''}
        className="mt-4 space-y-3"
        disabled={isSubmitted}
      >
        {optionsArray.map(([key, value]) => (
          <Label
            key={key}
            className={`flex items-center rounded-md border p-4 cursor-pointer transition-all
              ${userAnswer === key && !isSubmitted ? 'border-blue-500 ring-2 ring-blue-200' : ''}
              ${isSubmitted && key === question.correct_answer ? 'bg-green-100 border-green-500' : ''}
              ${isSubmitted && userAnswer === key && !isCorrect ? 'bg-red-100 border-red-500' : ''}
            `}
          >
            <RadioGroupItem value={key} id={`${question.id}-${key}`} />
            <span className="ml-3">{value}</span>
          </Label>
        ))}
      </RadioGroup>

      {isSubmitted && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-md p-3 text-sm
            ${isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
          `}
        >
          {isCorrect ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
          <div>
            <p className="font-semibold">{isCorrect ? 'Correct!' : 'Incorrect.'}</p>
            <p className="mt-1">{question.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}