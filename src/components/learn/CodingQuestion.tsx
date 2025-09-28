// src/components/learn/CodingQuestion.tsx (Corrected)
'use client';

import { useState } from 'react';
import CodeEditor from './CodeEditor';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

type Question = {
  id: string;
  question_text: string;
  code_stub?: string | null;
};

export default function CodingQuestion({ question }: { question: Question }) {
  const [code, setCode] = useState(question.code_stub || '');
  const [output, setOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleCodeChange = (value: string | undefined) => {
    setCode(value || '');
  };

  const handleRunCode = async () => {
    setIsLoading(true);
    setOutput(null);
    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language: 'python' }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setOutput(data.output || 'No output.');

    } catch (error: any) {
      setOutput(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mb-8 border-b pb-6">
      <p className="font-medium whitespace-pre-wrap">{question.question_text}</p>
      <div className="mt-4">
        {/* --- THIS IS THE CORRECTED LINE --- */}
        <CodeEditor initialCode={code} onChange={handleCodeChange} />
      </div>
      <div className="mt-4 flex items-center gap-4">
        <Button onClick={handleRunCode} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Running...
            </>
          ) : (
            'Run Code'
          )}
        </Button>
      </div>
      {output && (
        <div className="mt-4">
          <h4 className="font-semibold text-sm">Output:</h4>
          <pre className="mt-2 w-full rounded-md bg-gray-900 p-4 text-sm text-white whitespace-pre-wrap">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}