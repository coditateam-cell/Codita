// src/components/learn/ContentBlockRenderer.tsx
'use client';

import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import CodeEditor from './CodeEditor';
import TaskSolver from './TaskSolver';
import { Play, Loader2, ClipboardCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '../ui/card';
import Image from 'next/image';
import { getPistonLanguage } from '@/lib/utils'; // <-- 1. IMPORT

// ... (Your type definitions)
type TextBlockData = { content: string };
type CodeBlockData = { code: string; language?: string };
type TableBlockData = { headers: string[]; rows: string[][] };
type ImageBlockData = { src: string; alt?: string; size?: 'small' | 'medium' | 'full'; alignment?: 'left' | 'center' | 'right' };
type TaskBlockData = { question_text: string; code_stub?: string; solution_code?: string; test_input?: string; expected_output?: string };
type ContentBlock = {
  id: string;
  block_type: 'text' | 'code' | 'table' | 'image' | 'task';
  block_data: Record<string, unknown>;
};


// 2. UPDATE InteractiveCodeBlock PROPS
function InteractiveCodeBlock({ blockData, languageName }: { blockData: CodeBlockData; languageName: string }) {
  const [code, setCode] = useState(blockData.code || '');
  const [output, setOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRunCode = async () => {
    setIsLoading(true);
    setOutput('');

    // 3. FIX HARD-CODED LANGUAGE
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
          code,
          language: langInfo.pistonName,
          version: langInfo.version,
        }),
      });
      const data = await response.json();
      const resultOutput = data.stdout || data.stderr || '';
      setOutput(resultOutput);
      if (!response.ok) throw new Error(resultOutput || data.error || data.message);
    } catch (error: unknown) {
      setOutput(`Error: ${(error instanceof Error ? error.message : String(error))}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // ... (Your existing InteractiveCodeBlock JSX)
    <div className="space-y-4">
      <CodeEditor initialCode={code || ''} onChange={(value) => setCode(value || '')} />
      <Button onClick={handleRunCode} disabled={isLoading}>
        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
        Run Code
      </Button>
      {output !== null && (
          <div>
            <h4 className="font-semibold text-sm">Output:</h4>
            <pre className={cn(
              "mt-2 w-full rounded-md bg-gray-900 p-4 text-sm text-white whitespace-pre-wrap",
              output?.startsWith('Error:') && 'text-red-400'
            )}>
              {output || '(No output)'}
            </pre>
          </div>
      )}
    </div>
  );
}

// 4. UPDATE ContentBlockRenderer PROPS
export default function ContentBlockRenderer({ block, languageName }: { block: ContentBlock; languageName: string }) {
  switch (block.block_type) {
    case 'text':
      // ... (your text case)
      const textData = block.block_data as TextBlockData;
      return <div dangerouslySetInnerHTML={{ __html: textData.content || '' }} />;

    case 'code':
      const codeData = block.block_data as CodeBlockData;
      return (
        <div className="my-6 rounded-xl border overflow-hidden">
          {/* ... (your SyntaxHighlighter) ... */}
          <div className="bg-gray-800 p-4 rounded-t-xl">
            <SyntaxHighlighter
              language={codeData.language || 'plaintext'}
              style={materialDark} customStyle={{ margin: 0, background: 'transparent' }} codeTagProps={{className: "text-sm"}}>
              {codeData.code || ''}
            </SyntaxHighlighter>
          </div>
          <div className="p-4 bg-muted/30 rounded-b-xl">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary" size="sm">Try It Yourself</Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Interactive Code Editor</DialogTitle>
                </DialogHeader>
                {/* 5. PASS languageName DOWN */}
                <InteractiveCodeBlock blockData={codeData} languageName={languageName} />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      );
    // ... (your 'table' and 'image' cases)
    case 'table':
      const { headers, rows } = block.block_data as TableBlockData;
      if (headers.length === 0 || rows.length === 0) return null;
      return (
        <div className="my-6 rounded-xl border bg-muted/30 p-2 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  {headers.map((header: string, index: number) => ( <th key={index} className="p-3 text-left font-semibold">{header}</th> ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row: string[], rowIndex: number) => (
                  <tr key={rowIndex} className="border-b last:border-none">
                    {row.map((cell: string, cellIndex: number) => ( <td key={cellIndex} className="p-3">{cell}</td> ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case 'image':
      const { src, alt = 'Content image', size = 'medium', alignment = 'center' } = block.block_data as ImageBlockData;
      const figureClasses = cn( "my-8 flex", { 'justify-start': alignment === 'left', 'justify-center': alignment === 'center', 'justify-end': alignment === 'right', });
      const imageClasses = cn( "h-auto rounded-lg border", { 'max-w-xs': size === 'small', 'max-w-md': size === 'medium', 'w-full': size === 'full' });
      if (!src) return null;
      return (
        <figure className={figureClasses}>
          <div>
            <Image
              src={src}
              alt={alt}
              width={size === 'small' ? 320 : size === 'medium' ? 512 : 800}
              height={size === 'small' ? 240 : size === 'medium' ? 384 : 600}
              className={imageClasses}
              style={{ objectFit: 'contain', width: 'auto' }}
            />
            {alt && ( <figcaption className="text-center text-sm text-muted-foreground mt-2"> {alt} </figcaption> )}
          </div>
        </figure>
      );
    
    case 'task':
      const taskData = block.block_data as TaskBlockData;
      const taskTitle = taskData.question_text ? taskData.question_text.split('\n')[0].replace(/#/g, '').trim() : "Coding Task";

      return (
        <div className="my-8">
          <Card className="bg-blue-50/50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900/30">
            {/* ... (your CardHeader) ... */}
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-300">
                <ClipboardCheck />
                Hands-On Task
              </CardTitle>
              <CardDescription>{taskTitle}</CardDescription>
            </CardHeader>
            <CardContent>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary">Solve Task</Button>
                </DialogTrigger>
                <DialogContent className="w-[90vw] h-[90vh] p-0 flex flex-col">
                  <DialogHeader className="p-4 border-b bg-muted/40 shrink-0">
                    <DialogTitle>{taskTitle || "Coding Task"}</DialogTitle>
                  </DialogHeader>
                  {/* 6. PASS languageName DOWN */}
                  <TaskSolver blockData={taskData} languageName={languageName} />
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      );

    default:
      return null;
  }
}