// src/components/admin/TestEditorClient.tsx
'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

// Types
type Question = { id: string; question_text: string; difficulty: string; question_type: string; };
type Test = { id: string; test_type: string; test_questions: { question_id: string }[] };

interface TestEditorClientProps {
    topicId: string;
    initialTests: Test[];
    allQuestions: Question[];
}

const TEST_TYPES = ['assignment', 'basic', 'advanced', 'silver', 'gold'];

export default function TestEditorClient({ topicId, initialTests, allQuestions }: TestEditorClientProps) {
    const [tests, setTests] = useState<Test[]>(initialTests);
    const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});

    const getOrCreateTestId = async (testType: string) => {
        let test = tests.find(t => t.test_type === testType);
        if (test) return test.id;

        // If test doesn't exist, create it
        const response = await fetch('/api/admin/tests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic_id: topicId, test_type: testType }),
        });
        const newTest = await response.json();
        if (!response.ok) {
            toast.error(`Failed to create ${testType} test.`);
            throw new Error('Failed to create test');
        }
        setTests(prev => [...prev, { ...newTest, test_questions: [] }]);
        return newTest.id;
    };

    const handleAddQuestion = async (testType: string, questionId: string) => {
        setIsLoading({ ...isLoading, [`add-${questionId}`]: true });
        try {
            const testId = await getOrCreateTestId(testType);
            const response = await fetch('/api/admin/test-questions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ test_id: testId, question_id: questionId }),
            });
            if (!response.ok) throw new Error('Failed to add question');

            setTests(prev => prev.map(t =>
                t.id === testId
                    ? { ...t, test_questions: [...t.test_questions, { question_id: questionId }] }
                    : t
            ));
            toast.success("Question added to test.");

        } catch (error) {
            toast.error("An error occurred.");
        } finally {
            setIsLoading({ ...isLoading, [`add-${questionId}`]: false });
        }
    };
    
    const handleRemoveQuestion = async (testType: string, questionId: string) => {
         setIsLoading({ ...isLoading, [`remove-${questionId}`]: true });
         try {
            const testId = tests.find(t => t.test_type === testType)?.id;
            if(!testId) throw new Error('Test not found');

            await fetch('/api/admin/test-questions', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ test_id: testId, question_id: questionId }),
            });

             setTests(prev => prev.map(t =>
                t.id === testId
                    ? { ...t, test_questions: t.test_questions.filter(q => q.question_id !== questionId) }
                    : t
            ));
            toast.success("Question removed from test.");
         } catch (error) {
             toast.error("Failed to remove question.");
         } finally {
            setIsLoading({ ...isLoading, [`remove-${questionId}`]: false });
         }
    };


    return (
        <Tabs defaultValue="assignment" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
                {TEST_TYPES.map(type => <TabsTrigger key={type} value={type} className="capitalize">{type}</TabsTrigger>)}
            </TabsList>
            {TEST_TYPES.map(type => {
                const currentTest = tests.find(t => t.test_type === type);
                const assignedQuestionIds = new Set(currentTest?.test_questions.map(q => q.question_id) || []);
                const assignedQuestions = allQuestions.filter(q => assignedQuestionIds.has(q.id));
                const availableQuestions = allQuestions.filter(q => !assignedQuestionIds.has(q.id));

                return (
                    <TabsContent key={type} value={type}>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Assigned Questions Column */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Assigned Questions ({assignedQuestions.length})</CardTitle>
                                    <CardDescription>These questions are currently in the "{type}" test.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    {assignedQuestions.length > 0 ? assignedQuestions.map(q => (
                                        <div key={q.id} className="flex items-center justify-between p-2 border rounded-md">
                                            <p className="text-sm truncate">{q.question_text}</p>
                                            <Button variant="ghost" size="icon" onClick={() => handleRemoveQuestion(type, q.id)} disabled={isLoading[`remove-${q.id}`]}>
                                                {isLoading[`remove-${q.id}`] ? <Loader2 className="h-4 w-4 animate-spin"/> : <Trash2 className="h-4 w-4 text-red-500" />}
                                            </Button>
                                        </div>
                                    )) : <p className="text-sm text-center text-muted-foreground py-4">No questions assigned yet.</p>}
                                </CardContent>
                            </Card>

                            {/* Available Questions Column */}
                             <Card>
                                <CardHeader>
                                    <CardTitle>Available Questions ({availableQuestions.length})</CardTitle>
                                    <CardDescription>Add questions from the question bank.</CardDescription>
                                </CardHeader>
                                <CardContent className="max-h-[60vh] overflow-y-auto space-y-2">
                                     {availableQuestions.map(q => (
                                        <div key={q.id} className="flex items-center justify-between p-2 border rounded-md">
                                            <p className="text-sm truncate">{q.question_text}</p>
                                            <Button variant="ghost" size="icon" onClick={() => handleAddQuestion(type, q.id)} disabled={isLoading[`add-${q.id}`]}>
                                                 {isLoading[`add-${q.id}`] ? <Loader2 className="h-4 w-4 animate-spin"/> : <PlusCircle className="h-4 w-4 text-green-500" />}
                                            </Button>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                )
            })}
        </Tabs>
    );
}