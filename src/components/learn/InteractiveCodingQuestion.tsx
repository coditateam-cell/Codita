// src/components/learn/InteractiveCodingQuestion.tsx
'use client';

import { useState } from 'react';
import CodeEditor from '@/components/learn/CodeEditor';
import { Button } from '@/components/ui/button';
import { Play, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getPistonLanguage } from '@/lib/utils';

interface InteractiveCodingQuestionProps {
  questionText: string;
  initialCode: string;
  onCodeChange: (value: string) => void;
  languageName?: string;
  languageVersion?: string;
}

export default function InteractiveCodingQuestion({
  questionText,
  initialCode,
  onCodeChange,
  languageName = "python",
  languageVersion,
}: InteractiveCodingQuestionProps) {
  const [output, setOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRunCode = async () => {
    setIsLoading(true);
    setOutput('');

    // Use getPistonLanguage helper for proper language mapping
    const langInfo = getPistonLanguage(languageName);
    if (!langInfo) {
      setOutput(`Error: Language "${languageName}" is not configured.`);
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: initialCode,
          language: langInfo.pistonName,
          version: langInfo.version,
          stdin: "", // No stdin for interactive questions
        }),
      });

      const data = await response.json();
      const resultOutput = data.stdout || data.stderr || '';
      setOutput(resultOutput);
      if (!response.ok) {
        throw new Error(resultOutput || data.error || "Failed to execute");
      }
    } catch (error: unknown) {
      setOutput(`Error: ${(error instanceof Error ? error.message : String(error))}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col gap-4 md:flex-row">
      {/* Left Side: Question Description */}
      <div className="md:w-1/2 overflow-y-auto pr-2">
        <div
          className="prose prose-sm dark:prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: questionText }}
        />
      </div>

      {/* Right Side: Editor and Output */}
      <div className="flex-1 md:w-1/2 flex flex-col gap-4">
        <div className="flex-1 relative">
          <CodeEditor
            initialCode={initialCode}
            onChange={(value) => onCodeChange(value || '')}
            language={languageName.toLowerCase()}
          />
        </div>
        <div className="h-[200px] flex flex-col">
          <Button onClick={handleRunCode} disabled={isLoading} className="mb-2 w-fit">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
            Run Code
          </Button>
          <div className="flex-1 p-4 bg-muted rounded-md text-sm whitespace-pre-wrap font-mono overflow-y-auto">
            <pre> 
              {output === null ? 'Run code to see output...' : (output || '(No output)')}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}