// src/components/learn/TheoryQuestion.tsx (Fully Corrected)
'use client';

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { CheckCircle2, XCircle } from 'lucide-react';

type Question = {
  id: string;
  question_text: string;
  options: { [key: string]: string } | null;
  correct_answer: string;
  explanation: string;
};

interface TheoryQuestionProps {
  question: Question;
  userAnswer: string | null;
  onAnswerChange: (selectedOption: string) => void;
  isSubmitted: boolean;
  isCorrect: boolean | null;
}

export default function TheoryQuestion({ question, userAnswer, onAnswerChange, isSubmitted, isCorrect }: TheoryQuestionProps) {
  const optionsArray = question.options ? Object.entries(question.options) : [];

  return (
    <div className="mb-8 pb-6">
      <p className="font-medium whitespace-pre-wrap mb-4">{question.question_text}</p>
      
      <RadioGroup
        onValueChange={onAnswerChange}
        value={userAnswer || ''}
        className="space-y-3"
        disabled={isSubmitted}
      >
        {optionsArray.map(([key, value]) => {
            const isSelected = userAnswer === key;
            const isTheCorrectAnswer = key === question.correct_answer;

            let stateClass = '';
            if (isSubmitted) {
                if (isTheCorrectAnswer) stateClass = 'border-green-500 ring-2 ring-green-200 bg-green-50';
                else if (isSelected) stateClass = 'border-red-500 ring-2 ring-red-200 bg-red-50';
            } else if (isSelected) {
                stateClass = 'border-primary ring-2 ring-primary/20';
            }

            return (
                <Label
                    key={key}
                    className={`flex items-center rounded-md border p-4 cursor-pointer transition-all ${stateClass}`}
                >
                    <RadioGroupItem value={key} id={`${question.id}-${key}`} />
                    <span className="ml-3 flex-1">{value}</span>
                </Label>
            );
        })}
      </RadioGroup>

      {isSubmitted && isCorrect !== null && (
        <div
          className={`mt-6 flex items-start gap-3 rounded-lg p-4 text-sm
            ${isCorrect ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'} `}
        >
          {isCorrect ? <CheckCircle2 className="h-5 w-5 flex-shrink-0 mt-0.5 text-green-600" /> : <XCircle className="h-5 w-5 flex-shrink-0 mt-0.5 text-red-600" />}
          <div>
            <p className="font-bold text-base">{isCorrect ? 'Correct!' : 'Incorrect.'}</p>
            <p className="mt-1">{question.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}