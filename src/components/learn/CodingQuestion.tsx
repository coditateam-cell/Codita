// src/components/learn/CodingQuestion.tsx
'use client';

import CodeEditor from '@/components/learn/CodeEditor';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, RefreshCcw } from 'lucide-react';

interface CodingQuestionProps {
  question: {
    question_text: string;
    code_stub?: string | null;
  };
  languageName: string;
  userCode: string;
  onCodeChange: (value: string | undefined) => void;
  isSubmitted: boolean;
  isCorrect: boolean | null;
  userOutput: string | null;
  onTryAgain: () => void;
}

export default function CodingQuestion({
  question,
  languageName, // This prop is now accepted, but not directly used here
  userCode,
  onCodeChange,
  isSubmitted,
  isCorrect,
  userOutput,
  onTryAgain,
}: CodingQuestionProps) {
  return (
    <div className="flex h-full flex-col gap-4 md:flex-row">
      {/* Left Side: Question Description */}
      <div className="md:w-1/2 overflow-y-auto pr-2">
        <div
          className="prose prose-sm dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: question.question_text }}
        />
      </div>

      {/* Right Side: Editor and Output */}
      <div className="flex-1 md:w-1/2 flex flex-col gap-4">
        <div className="flex-1 relative">
          <CodeEditor
            initialCode={userCode}
            onChange={onCodeChange}
            language={languageName.toLowerCase()}
          />
        </div>
        <div className="h-[150px] flex flex-col">
          <div className="flex-1 p-4 bg-muted rounded-md text-sm whitespace-pre-wrap font-mono overflow-y-auto">
            {isSubmitted ? (
              // Show submission result
              <div
                className={`flex items-center gap-2 font-semibold ${isCorrect ? 'text-green-500' : 'text-red-500'
                  }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                <span>{isCorrect ? 'Correct Answer' : 'Incorrect Answer'}</span>
              </div>
            ) : (
              // Show code output
              <pre>{userOutput || 'Run code to see output...'}</pre>
            )}
          </div>
          {isSubmitted && (
            <Button
              variant="outline"
              size="sm"
              onClick={onTryAgain}
              className="mt-2"
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}