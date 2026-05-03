// src/components/learn/CodeScratchpad.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import CodeEditor from './CodeEditor';
import { ChevronRight, Code, Play, Loader2, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const SCRATCHPAD_STORAGE_KEY = 'code-scratchpad-content';

export default function CodeScratchpad() {
    const [isOpen, setIsOpen] = useState(false);
    const [code, setCode] = useState('');
    const [output, setOutput] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Load saved code from local storage on initial render
    useEffect(() => {
        try {
            const savedCode = localStorage.getItem(SCRATCHPAD_STORAGE_KEY);
            if (savedCode) {
                setCode(savedCode);
            } else {
                setCode("");
            }
        } catch (error) {
            console.error("Could not access local storage:", error);
            setCode('# Local storage is unavailable. Code will not be saved.');
        }
    }, []);

    const handleCodeChange = (value: string | undefined) => {
        const newCode = value || '';
        setCode(newCode);
        try {
            localStorage.setItem(SCRATCHPAD_STORAGE_KEY, newCode);
        } catch (error) {
            console.error("Could not save to local storage:", error);
        }
    };

    const handleRunCode = async () => {
        setIsLoading(true);
        setOutput('');
        try {
            const response = await fetch('/api/execute', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    code, 
                    language: 'python',
                    version: '3.10.0'
                }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Execution failed');
            const resultOutput = data.stdout || data.stderr || '';
            setOutput(resultOutput);
        } catch (error: unknown) {
            const errorMessage = (error instanceof Error ? error.message : String(error)) || 'An unknown error occurred';
            toast.error(`Execution Error: ${errorMessage}`);
            setOutput(`Error: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClear = () => {
        setCode('');
        setOutput(null);
        try {
            localStorage.removeItem(SCRATCHPAD_STORAGE_KEY);
            toast.success('Scratchpad cleared!');
        } catch (error) {
            console.error("Could not clear local storage:", error);
        }
    };

    return (
        <>
            <AnimatePresence>
                {isOpen ? (
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className="fixed top-0 right-0 h-full w-full md:w-1/2 lg:w-2/5 bg-white dark:bg-gray-950 border-l shadow-2xl z-50 flex flex-col"
                        style={{ top: '64px', height: 'calc(100vh - 64px)' }} // Adjust for TopBar
                    >
                        <div className="flex items-center justify-between p-2 border-b bg-muted/30">
                            <h3 className="font-semibold text-sm ml-2">Code Scratchpad</h3>
                            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="flex-1 min-h-0">
                            <CodeEditor initialCode={code} onChange={handleCodeChange} />
                        </div>
                        <div className="h-1/3 flex flex-col border-t">
                            <div className="p-2 flex items-center justify-between border-b">
                                <span className="text-sm font-medium">Output</span>
                                <div className="flex gap-2">
                                     <Button variant="outline" size="sm" onClick={handleClear}>
                                        <Trash2 className="mr-2 h-4 w-4"/>
                                        Clear
                                    </Button>
                                    <Button size="sm" onClick={handleRunCode} disabled={isLoading}>
                                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
                                        Run
                                    </Button>
                                </div>
                            </div>
                            <pre className={cn(
                                "flex-1 w-full p-4 text-sm whitespace-pre-wrap overflow-auto bg-gray-900 text-white",
                                output?.startsWith('Error:') && 'text-red-400'
                            )}>
                                {output === null ? 'Click "Run" to see your code\'s output...' : (output || ' ')}
                            </pre>
                        </div>
                    </motion.div>
                ) : (
                     <motion.button
                        initial={{ x: 50 }}
                        animate={{ x: 0 }}
                        transition={{ delay: 0.5 }}
                        onClick={() => setIsOpen(true)}
                        className="fixed top-1/2 -translate-y-1/2 right-0 bg-primary text-primary-foreground p-2 rounded-l-md shadow-lg z-40 flex items-center gap-2"
                        style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
                    >
                        <Code className="h-4 w-4" style={{ transform: 'rotate(90deg)' }}/>
                        <span className="text-sm font-medium">Code Editor</span>
                    </motion.button>
                )}
            </AnimatePresence>
        </>
    );
}