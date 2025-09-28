// src/app/test/page.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, ArrowLeft, ArrowRight, PartyPopper } from 'lucide-react';
import TheoryQuestion from '@/components/learn/TheoryQuestion';
import CodingQuestion from '@/components/learn/CodingQuestion';
import { toast, Toaster } from 'sonner';

type Question = { id: string; question_type: 'theory' | 'coding'; question_text: string; options: { [key: string]: string }; correct_answer: string; explanation: string; code_stub?: string | null; };

export default function TestPage() {
  // State for the whole page
  const [testState, setTestState] = useState<'settings' | 'in_progress' | 'results'>('settings');
  const [isLoading, setIsLoading] = useState(false);
  
  // State for settings
  const [questionCount, setQuestionCount] = useState('10');

  // State for the active test
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [testAnswers, setTestAnswers] = useState<{ [key: string]: string }>({});
  const [testResult, setTestResult] = useState<{ score: number; total: number } | null>(null);

  const handleGenerateTest = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/generate-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionCount: parseInt(questionCount) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      if (data.length === 0) {
        toast.error("No questions found for the selected criteria.");
        return;
      }
      
      setQuestions(data);
      setTestState('in_progress');

    } catch (error: any) {
      toast.error(error.message || "Failed to generate test.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestAnswerChange = (questionId: string, answer: string) => {
    setTestAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleGradeTest = () => {
    let correctCount = 0;
    questions.forEach(q => {
      if (q.question_type === 'theory' && testAnswers[q.id] === q.correct_answer) {
        correctCount++;
      }
    });
    const score = (correctCount / questions.length) * 100;
    setTestResult({ score: Math.round(score), total: questions.length });
    setTestState('results');
  };
  
  const resetTest = () => {
    setTestState('settings');
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setTestAnswers({});
    setTestResult(null);
  };

  if (testState === 'in_progress') {
    const currentQuestion = questions[currentQuestionIndex];
    return (
      <div className="container mx-auto p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Custom Test</CardTitle>
            <CardDescription>Question {currentQuestionIndex + 1} of {questions.length}</CardDescription>
          </CardHeader>
          <CardContent>
            {currentQuestion?.question_type === 'theory' && (
              <TheoryQuestion question={currentQuestion} userAnswer={testAnswers[currentQuestion.id] || null} onAnswerChange={handleTestAnswerChange} isSubmitted={false} />
            )}
            {currentQuestion?.question_type === 'coding' && (
              <CodingQuestion question={currentQuestion} />
            )}
            <div className="flex justify-between mt-6">
              <Button variant="outline" onClick={() => setCurrentQuestionIndex(p => p - 1)} disabled={currentQuestionIndex === 0}>Previous</Button>
              {currentQuestionIndex < questions.length - 1 ? (
                <Button onClick={() => setCurrentQuestionIndex(p => p + 1)}>Next</Button>
              ) : (
                <Button onClick={handleGradeTest}>Finish & Grade Test</Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (testState === 'results') {
    return (
      <div className="container mx-auto p-6 lg:p-8">
        <Card className="text-center p-8">
          <PartyPopper className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold">Test Complete!</h2>
          <p className="text-5xl font-bold my-4">{testResult?.score}%</p>
          <p className="text-gray-600">You answered {Math.round((testResult?.score ?? 0) / 100 * (testResult?.total ?? 0))} out of {testResult?.total} questions correctly.</p>
          <Button onClick={resetTest} className="mt-6">Create Another Test</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 lg:p-8">
      <Toaster richColors />
      <Card>
        <CardHeader>
          <CardTitle>Generate a Custom Test</CardTitle>
          <CardDescription>Customize a test to focus on what you want to practice.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <label htmlFor="question-count" className="w-40">Number of Questions</label>
            <Select onValueChange={setQuestionCount} defaultValue="10">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select count" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 Questions</SelectItem>
                <SelectItem value="10">10 Questions</SelectItem>
                <SelectItem value="20">20 Questions</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleGenerateTest} disabled={isLoading}>
            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : 'Generate Test'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}