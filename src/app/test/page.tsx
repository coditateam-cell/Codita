// src/app/test/page.tsx (Corrected)
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Checkbox } from "@/components/ui/checkbox";
// --- THIS IS THE FIX ---
import { Loader2, ArrowRight, PartyPopper, ChevronDown } from 'lucide-react'; // Import ChevronDown here
// --- END OF FIX ---
import TheoryQuestion from '@/components/learn/TheoryQuestion';
import CodingQuestion from '@/components/learn/CodingQuestion';
import { toast, Toaster } from 'sonner';
import { Label } from '@/components/ui/label';


// --- Type Definitions ---
type Question = { id: string; question_type: 'theory' | 'coding'; question_text: string; options: { [key: string]: string }; correct_answer: string; explanation: string; code_stub?: string | null; };
type Topic = { id: string, title: string };

// --- Main Component ---
export default function TestPage() {
  // --- State Management ---
  const [testState, setTestState] = useState<'settings' | 'in_progress' | 'results'>('settings');
  const [isLoading, setIsLoading] = useState(false);
  const [allTopics, setAllTopics] = useState<Topic[]>([]);
  
  // State for test settings
  const [selectedTopicIds, setSelectedTopicIds] = useState<Set<string>>(new Set());
  const [selectedDifficulties, setSelectedDifficulties] = useState<Set<string>>(new Set(['easy', 'medium']));
  const [selectedType, setSelectedType] = useState('all');
  const [questionCount, setQuestionCount] = useState('10');

  // State for the active test
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [testAnswers, setTestAnswers] = useState<{ [key: string]: string }>({});
  const [testResult, setTestResult] = useState<{ score: number; total: number } | null>(null);

  // Fetch topics on component mount
  useEffect(() => {
    const fetchTopics = async () => {
        const response = await fetch('/api/topics');
        const data = await response.json();
        setAllTopics(data);
    };
    fetchTopics();
  }, []);

  // --- Handlers ---
  const handleGenerateTest = async () => {
    if (selectedTopicIds.size === 0) {
        toast.error("Please select at least one topic.");
        return;
    }
    setIsLoading(true);
    try {
      const response = await fetch('/api/generate-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            questionCount: parseInt(questionCount),
            topicIds: Array.from(selectedTopicIds),
            difficulties: Array.from(selectedDifficulties),
            questionType: selectedType
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate test.");

      if (data.length === 0) {
        toast.warning("No questions found for the selected criteria. Try broadening your search!");
        return;
      }
      
      setQuestions(data);
      setTestState('in_progress');

    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  // --- Helper functions for multi-select dropdowns ---
  const toggleSelection = (set: Set<string>, item: string) => {
      const newSet = new Set(set);
      if (newSet.has(item)) {
          newSet.delete(item);
      } else {
          newSet.add(item);
      }
      return newSet;
  };

  const renderSelectedItemsText = (set: Set<string>, allItems: {id: string, title: string}[], defaultText: string) => {
      if (set.size === 0) return defaultText;
      if (set.size === allItems.length) return "All Topics";
      if (set.size === 1) {
          const singleId = Array.from(set)[0];
          const item = allItems.find(t => t.id === singleId);
          return item ? item.title : defaultText;
      }
      return `${set.size} topics selected`;
  };

  // --- Sub-components for different test states ---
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
              <TheoryQuestion question={currentQuestion} userAnswer={testAnswers[currentQuestion.id] || null} onAnswerChange={(answer) => setTestAnswers(prev => ({...prev, [currentQuestion.id]: answer}))} isSubmitted={false} isCorrect={null} />
            )}
            {currentQuestion?.question_type === 'coding' && (
              <CodingQuestion question={currentQuestion} userCode={testAnswers[currentQuestion.id] || currentQuestion.code_stub || ''} onCodeChange={(code) => setTestAnswers(prev => ({...prev, [currentQuestion.id]: code}))} isSubmitted={false} isCorrect={null} />
            )}
            <div className="flex justify-between mt-6 border-t pt-4">
              <Button variant="outline" onClick={() => setCurrentQuestionIndex(p => p - 1)} disabled={currentQuestionIndex === 0}>Previous</Button>
              {currentQuestionIndex < questions.length - 1 ? (
                <Button onClick={() => setCurrentQuestionIndex(p => p + 1)}>Next <ArrowRight className="ml-2 h-4 w-4"/></Button>
              ) : (
                <Button onClick={() => { /* Implement Grading */ setTestState('results'); }}>Finish & Grade Test</Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (testState === 'results') {
    return (
      <div className="container mx-auto p-6 lg:p-8 text-center">
        <Card className="p-8">
            <PartyPopper className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold">Test Complete!</h2>
            <Button onClick={() => setTestState('settings')} className="mt-6">Create Another Test</Button>
        </Card>
      </div>
    );
  }

  // --- Main Settings UI ---
  return (
    <div className="container mx-auto p-6 lg:p-8">
      <Toaster richColors />
      <Card>
        <CardHeader>
          <CardTitle>Generate a Custom Test</CardTitle>
          <CardDescription>Customize a test to focus on exactly what you want to practice.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
            
            {/* Topic Selector */}
            <div className="space-y-2">
                <Label>Topics (Required)</Label>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full justify-between">
                            <span>{renderSelectedItemsText(selectedTopicIds, allTopics, "Select topics...")}</span>
                            <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                        <DropdownMenuLabel>Select Topics</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {allTopics.map(topic => (
                             <DropdownMenuItem key={topic.id} onSelect={(e) => e.preventDefault()}>
                                <Checkbox
                                    id={`topic-${topic.id}`}
                                    checked={selectedTopicIds.has(topic.id)}
                                    onCheckedChange={() => setSelectedTopicIds(toggleSelection(selectedTopicIds, topic.id))}
                                />
                                <Label htmlFor={`topic-${topic.id}`} className="ml-2 cursor-pointer">{topic.title}</Label>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Difficulty Selector */}
            <div className="space-y-2">
                <Label>Difficulty</Label>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full justify-between">
                            <span>{renderSelectedItemsText(selectedDifficulties, [{id: 'easy', title: 'Easy'}, {id: 'medium', title: 'Medium'}, {id: 'hard', title: 'Hard'}], "Select difficulties...")}</span>
                            <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                       {['easy', 'medium', 'hard'].map(d => (
                             <DropdownMenuItem key={d} onSelect={(e) => e.preventDefault()}>
                                <Checkbox
                                    id={`diff-${d}`}
                                    checked={selectedDifficulties.has(d)}
                                    onCheckedChange={() => setSelectedDifficulties(toggleSelection(selectedDifficulties, d))}
                                />
                                <Label htmlFor={`diff-${d}`} className="ml-2 cursor-pointer capitalize">{d}</Label>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Question Type Selector */}
            <div className="space-y-2">
              <Label>Question Type</Label>
              <Select onValueChange={setSelectedType} defaultValue="all">
                <SelectTrigger><SelectValue/></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="theory">Theory</SelectItem>
                  <SelectItem value="coding">Coding</SelectItem>
                </SelectContent>
              </Select>
            </div>

             {/* Number of Questions Selector */}
            <div className="space-y-2">
              <Label>Number of Questions</Label>
              <Select onValueChange={setQuestionCount} defaultValue="10">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 Questions</SelectItem>
                  <SelectItem value="10">10 Questions</SelectItem>
                  <SelectItem value="20">20 Questions</SelectItem>
                  <SelectItem value="30">30 Questions</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="border-t pt-6 flex justify-end">
            <Button size="lg" onClick={handleGenerateTest} disabled={isLoading}>
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : 'Generate Test'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// No longer need the local helper component