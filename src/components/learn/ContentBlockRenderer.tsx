// src/components/learn/ContentBlockRenderer.tsx (Updated with Image Styling)
'use client';

import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import CodeEditor from './CodeEditor';
import { Play, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils'; // Import cn utility

type ContentBlock = {
  id: string;
  block_type: 'text' | 'code' | 'table' | 'image';
  block_data: any;
};

// --- (InteractiveCodeBlock component remains unchanged) ---
function InteractiveCodeBlock({ blockData }: { blockData: any }) {
    const [code, setCode] = useState(blockData.code || '');
    const [output, setOutput] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleRunCode = async () => {
        setIsLoading(true);
        setOutput('');
        try {
            const response = await fetch('/api/execute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, language: 'python' }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            setOutput(data.output);
        } catch (error: any) {
            setOutput(`Error: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <CodeEditor initialCode={code} onChange={(value) => setCode(value || '')} />
            <Button onClick={handleRunCode} disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
                Run Code
            </Button>
            {output !== null && (
                 <div>
                    <h4 className="font-semibold text-sm">Output:</h4>
                    <pre className="mt-2 w-full rounded-md bg-gray-900 p-4 text-sm text-white whitespace-pre-wrap">
                        {output || '(No output)'}
                    </pre>
                </div>
            )}
        </div>
    );
}


export default function ContentBlockRenderer({ block }: { block: ContentBlock }) {
  switch (block.block_type) {
    case 'text':
      return <div dangerouslySetInnerHTML={{ __html: block.block_data.content }} />;

    case 'code':
       return (
        <div className="my-6 rounded-xl border overflow-hidden">
            <div className="bg-gray-800 p-4 rounded-t-xl">
                 <SyntaxHighlighter
                    language={block.block_data.language}
                    style={materialDark}
                    customStyle={{ margin: 0, background: 'transparent' }}
                    codeTagProps={{className: "text-sm"}}
                >
                    {block.block_data.code}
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
                        <InteractiveCodeBlock blockData={block.block_data} />
                    </DialogContent>
                </Dialog>
            </div>
        </div>
      );
    case 'table':
        const { headers, rows } = block.block_data;
      if (!headers || !rows) return null;
      return (
        <div className="my-6 rounded-xl border bg-muted/30 p-2 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b">
                            {headers.map((header: string, index: number) => (
                                <th key={index} className="p-3 text-left font-semibold">{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row: string[], rowIndex: number) => (
                            <tr key={rowIndex} className="border-b last:border-none">
                                {row.map((cell: string, cellIndex: number) => (
                                    <td key={cellIndex} className="p-3">{cell}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      );
    // --- UPDATED CASE FOR IMAGES WITH STYLING ---
    case 'image':
      const { src, alt, size = 'medium', alignment = 'center' } = block.block_data;
      
      const figureClasses = cn(
        "my-8 flex",
        {
            'justify-start': alignment === 'left',
            'justify-center': alignment === 'center',
            'justify-end': alignment === 'right',
        }
      );

      const imageClasses = cn(
        "h-auto rounded-lg border",
        {
            'max-w-xs': size === 'small',
            'max-w-md': size === 'medium',
            'w-full': size === 'full'
        }
      );

      return (
        <figure className={figureClasses}>
          <div>
            <img 
              src={src} 
              alt={alt || 'Content image'} 
              className={imageClasses}
            />
            {alt && (
              <figcaption className="text-center text-sm text-muted-foreground mt-2">
                  {alt}
              </figcaption>
            )}
          </div>
        </figure>
      );

    default:
      return null;
  }
}