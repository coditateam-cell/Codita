// src/components/learn/InteractiveCodingQuestion.tsx
'use client';

import { useState } from 'react';
import CodeEditor from './CodeEditor';
import { Button } from '@/components/ui/button';
import { Loader2, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InteractiveCodingQuestionProps {
  questionText: string;
  initialCode: string;
  onCodeChange: (code: string) => void;
}

export default function InteractiveCodingQuestion({ questionText, initialCode, onCodeChange }: InteractiveCodingQuestionProps) {
    const [output, setOutput] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleRunCode = async () => {
        setIsLoading(true);
        setOutput('');
        try {
            const response = await fetch('/api/execute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: initialCode, language: 'python' }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            setOutput(data.output);
        } catch (error: unknown) {
            setOutput(`Error: ${(error instanceof Error ? error.message : String(error))}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <p className="font-medium whitespace-pre-wrap mb-4">{questionText}</p>
            <CodeEditor initialCode={initialCode} onChange={(value) => onCodeChange(value || '')} />
            <Button onClick={handleRunCode} disabled={isLoading} variant="secondary">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
                Run Code
            </Button>
            {output !== null && (
                 <div>
                    <h4 className="font-semibold text-sm">Output:</h4>
                    <pre className={cn(
                        "mt-2 w-full rounded-md bg-gray-900 p-4 text-sm text-white whitespace-pre-wrap",
                        output.startsWith('Error:') && 'text-red-400'
                    )}>
                        {output || '(No output)'}
                    </pre>
                </div>
            )}
        </div>
    );
}