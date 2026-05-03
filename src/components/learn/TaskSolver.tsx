// src/components/learn/TaskSolver.tsx
'use client';

import { useState, useEffect } from 'react';
// ... (all your other imports: remark, CodeEditor, Button, etc.)
import { Loader2, Play, Rocket, CheckCircle2, XCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from '@/lib/utils';
import { getPistonLanguage } from '@/lib/utils'; // <-- 1. IMPORT THE HELPER
import { remark } from 'remark';
import remarkHtml from 'remark-html';
import CodeEditor from './CodeEditor';
import { Button } from '@/components/ui/button';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";


interface TaskSolverProps {
  blockData: {
    question_text: string;
    code_stub?: string;
    solution_code?: string;
    test_input?: string;
    expected_output?: string;
  };
  languageName: string; // <-- 2. ACCEPT THE PROP
}

function MarkdownRenderer({ content }: { content: string }) {
  // ... (your existing MarkdownRenderer code)
  const [html, setHtml] = useState('');
  useEffect(() => {
    const processMarkdown = async () => {
      const result = await remark()
        .use(remarkHtml).process(content);
      setHtml(String(result));
    };
    processMarkdown().catch(console.error);
  }, [content]);
  return (
    <div
      className="prose prose-sm dark:prose-invert max-w-none p-4 whitespace-pre-wrap break-words"
      style={{
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        fontFamily: 'monospace',
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default function TaskSolver({ blockData, languageName }: TaskSolverProps) { // <-- 3. GET THE PROP
  const [code, setCode] = useState(blockData.code_stub || '');
  const [output, setOutput] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  // ... (rest of your state)
  const [submissionStatus, setSubmissionStatus] = useState<'unchecked' | 'correct' | 'incorrect'>('unchecked');
  const [activeTab, setActiveTab] = useState('description');
  const [outputTab, setOutputTab] = useState('output');
  const [showSolutionDialog, setShowSolutionDialog] = useState(false);


  const executeCode = async (input: string) => {
    setIsLoading(true);
    setOutput('');
    setSubmissionStatus('unchecked');
    setOutputTab('output');

    // 4. GET LANGUAGE INFO
    const langInfo = getPistonLanguage(languageName);
    if (!langInfo) {
      setOutput(`Error: Language "${languageName}" is not configured.`);
      setIsLoading(false);
      return null;
    }

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // 5. UPDATE FETCH BODY
        body: JSON.stringify({
          code,
          language: langInfo.pistonName,
          version: langInfo.version,
          stdin: input,
        }),
      });
      const data = await response.json();
      // Piston API returns stdout/stderr in the main object
      const resultOutput = data.stdout || data.stderr || '';
      setOutput(resultOutput);

      if (!response.ok) throw new Error(resultOutput || data.error || data.message);

      return resultOutput;
    } catch (error: unknown) {
      // ... (your existing error handling)
      let errorMessage = `Error: ${(error instanceof Error ? error.message : String(error))}.`;
      if (error instanceof Error && error.message.toLowerCase().includes('failed to fetch')) {
        errorMessage += '\n\nThis might be a network issue or a browser extension (like an ad blocker) blocking the request. Please check your network and try disabling extensions for this site.';
      }
      setOutput(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // ... (rest of your component: handleRun, handleSubmit, JSX, etc.)
  // NO OTHER CHANGES NEEDED
  const handleRun = () => { executeCode(blockData.test_input || ""); };

  const handleSubmit = async () => {
    const result = await executeCode(blockData.test_input || "");
    if (result !== null) {
      const formattedResult = result.trim();
      const formattedExpected = (blockData.expected_output || "").trim();
      
      // Use flexible comparison like in practice tab
      let isCorrect = formattedResult === formattedExpected;
      
      if (!isCorrect && formattedResult && formattedExpected) {
        // Try different comparison strategies
        const comparisons = [
          // Remove all whitespace
          formattedResult.replace(/\s/g, '') === formattedExpected.replace(/\s/g, ''),
          // Normalize whitespace
          formattedResult.replace(/\s+/g, ' ').trim() === formattedExpected.replace(/\s+/g, ' ').trim(),
          // Remove quotes if present
          formattedResult.replace(/['"]/g, '') === formattedExpected.replace(/['"]/g, ''),
          // Case insensitive
          formattedResult.toLowerCase() === formattedExpected.toLowerCase(),
          // Check if output contains expected
          formattedResult.includes(formattedExpected),
          // Check if expected contains output
          formattedExpected.includes(formattedResult)
        ];
        
        isCorrect = comparisons.some(Boolean);
      }
      
      if (isCorrect) { 
        setSubmissionStatus('correct'); 
      } else { 
        setSubmissionStatus('incorrect'); 
      }
    }
  };

  const handleTabsChange = (tab: string) => {
    if (tab === 'solution') {
      setShowSolutionDialog(true);
    } else {
      setActiveTab(tab);
    }
  };

  const handleShowSolution = () => {
    setActiveTab('solution');
    setShowSolutionDialog(false);
  };

  const handleCancelSolution = () => {
    setShowSolutionDialog(false);
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden">
      {/* Main content area */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 min-h-0 overflow-hidden p-4">
        {/* Left panel - Description/Solution */}
        <div className="flex flex-col min-h-0 overflow-hidden">
          <Tabs value={activeTab} onValueChange={handleTabsChange} className="flex flex-col h-full min-h-0">
            <TabsList className="w-full grid grid-cols-2 shrink-0">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="solution" disabled={!blockData.solution_code}>Solution</TabsTrigger>
            </TabsList>
            <TabsContent value="description" className="flex-1 mt-2 min-h-0 overflow-hidden">
              <div className="h-full overflow-y-auto border rounded-md bg-background">
                <MarkdownRenderer content={blockData.question_text} />
              </div>
            </TabsContent>
            <TabsContent
              value="solution"
              className="flex-1 mt-2 min-h-0 overflow-hidden"
            >
              <div className="h-full overflow-hidden rounded-md border">
                <SyntaxHighlighter
                  language={languageName.toLowerCase() || "python"}
                  style={materialDark}
                  customStyle={{
                    margin: 0,
                    border: 'none',
                    height: '100%',
                    minHeight: 0,
                    boxShadow: 'none',
                    background: '#18181b',
                    color: '#f8fafc',
                    overflow: 'auto'
                  }}
                  codeTagProps={{ className: "text-sm" }}
                >
                  {blockData.solution_code || ''}
                </SyntaxHighlighter>
              </div>
            </TabsContent>
          </Tabs>

          <AlertDialog open={showSolutionDialog} onOpenChange={setShowSolutionDialog}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are You Sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  True growth comes from the struggle. Giving up now means missing a learning opportunity. Have you given it your 100%?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={handleCancelSolution}>I&apos;ll Keep Trying</AlertDialogCancel>
                <AlertDialogAction onClick={handleShowSolution}>Show Solution</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Right panel - Code Editor and Output */}
        <div className="flex flex-col gap-4 min-h-0 overflow-hidden">
          {/* Code Editor */}
          <div className="flex-1 min-h-0 overflow-hidden">
            <CodeEditor 
              initialCode={code} 
              onChange={(value) => setCode(value || '')} 
              language={languageName.toLowerCase()}
            />
          </div>

          {/* Output Panel */}
          <div className="h-80 flex flex-col min-h-0 overflow-hidden">
            <Tabs value={outputTab} onValueChange={setOutputTab} className="flex flex-col h-full bg-muted/30 rounded-md border">
              <TabsList className="px-2 pt-2 bg-transparent justify-start shrink-0">
                <TabsTrigger value="output">Console</TabsTrigger>
                <TabsTrigger value="testcases">Testcase</TabsTrigger>
              </TabsList>

              <TabsContent value="output" className="flex-1 p-2 min-h-0 overflow-hidden">
                {submissionStatus === 'correct' && (
                  <div className="h-full flex flex-col items-center justify-center gap-2 text-green-500">
                    <CheckCircle2 className="h-10 w-10" />
                    <p className="font-bold text-lg">Accepted</p>
                  </div>
                )}
                {submissionStatus === 'incorrect' && (
                  <div className="h-full flex flex-col items-center justify-center gap-2 text-red-500">
                    <XCircle className="h-10 w-10" />
                    <p className="font-bold text-lg">Wrong Answer</p>
                  </div>
                )}
                {submissionStatus === 'unchecked' && (
                  <pre className={cn(
                    "w-full h-full rounded-md bg-gray-900 p-4 text-sm text-white whitespace-pre-wrap overflow-auto",
                    output?.startsWith('Error:') && 'text-red-400'
                  )}>
                    {output === null ? 'Your code output will appear here...' : (output || ' ')}
                  </pre>
                )}
              </TabsContent>

              <TabsContent value="testcases" className="flex-1 p-2 text-sm min-h-0 overflow-hidden">
                <div className="h-full rounded-md bg-gray-900 p-4 text-white space-y-4 overflow-y-auto">
                  <div>
                    <p className="font-semibold text-gray-400 mb-1">Input (stdin):</p>
                    <pre className="whitespace-pre-wrap">{blockData.test_input || '(No input)'}</pre>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-400 mb-1">Expected Output:</p>
                    <pre className="whitespace-pre-wrap">{blockData.expected_output || '(No expected output)'}</pre>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Action buttons - Fixed at bottom */}
      <div className="shrink-0 flex justify-end gap-4 p-4 bg-background border-t border-border">
        <Button variant="secondary" onClick={handleRun} disabled={isLoading}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
          Run
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading || !blockData.expected_output} className="bg-green-600 hover:bg-green-700">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Rocket className="mr-2 h-4 w-4" />}
          Submit
        </Button>
      </div>
    </div>
  );
}