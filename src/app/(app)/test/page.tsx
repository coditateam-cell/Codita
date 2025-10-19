// src/app/test/page.tsx (Final, Corrected Version)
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
import { Loader2, ChevronDown } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Label } from '@/components/ui/label';
import ActiveTestSession from '@/components/practice/ActiveTestSession'; // The component that handles grading

// --- Type Definitions ---
type Question = { id: string; topic_id: string; question_type: 'theory' | 'coding'; question_text: string; options: { [key: string]: string }; correct_answer: string; explanation: string; code_stub?: string | null; };
type Topic = { id: string, title: string };

// --- Main Component ---
export default function TestPage() {
  // --- State Management ---
  const [testState, setTestState] = useState<'settings' | 'in_progress'>('settings');
  const [isLoading, setIsLoading] = useState(true);
  const [allTopics, setAllTopics] = useState<Topic[]>([]);
  
  // State for test settings
  const [selectedTopicIds, setSelectedTopicIds] = useState<Set<string>>(new Set());
  const [selectedDifficulties, setSelectedDifficulties] = useState<Set<string>>(new Set(['easy', 'medium']));
  const [selectedType, setSelectedType] = useState('all');
  const [questionCount, setQuestionCount] = useState('10');

  // State for the active test
  const [questions, setQuestions] = useState<Question[]>([]);

  // Fetch topics on component mount
  useEffect(() => {
    const fetchTopics = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/topics');
            const data = await response.json();
            setAllTopics(data);
        } catch {
            toast.error("Failed to load topics.");
        } finally {
            setIsLoading(false);
        }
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
        setIsLoading(false);
        return;
      }
      
      setQuestions(data);
      setTestState('in_progress'); // Switch to the active test view

    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      toast.error(message);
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
      if (set.size === allItems.length && allItems.length > 1) return `All ${allItems.length} topics`;
      if (set.size === 1) {
          const singleId = Array.from(set)[0];
          const item = allItems.find(t => t.id === singleId);
          return item ? item.title : defaultText;
      }
      return `${set.size} topics selected`;
  };

  // --- Main Render Logic ---
  return (
    <div className="container mx-auto p-6 lg:p-8">
      <Toaster richColors position="top-center" />
      
      {/* If testState is 'settings', show the configuration UI */}
      {testState === 'settings' && (
        <Card className="animate-in fade-in-50">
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
                    <Button variant="outline" className="w-full justify-between text-left">
                      <span>{renderSelectedItemsText(selectedTopicIds, allTopics, "Select topics...")}</span>
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64 max-h-60 overflow-y-auto">
                    <DropdownMenuLabel>Select Topics</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {allTopics.map(topic => (
                      <DropdownMenuItem key={topic.id} onSelect={(e) => e.preventDefault()}>
                        <Checkbox id={`topic-${topic.id}`} checked={selectedTopicIds.has(topic.id)} onCheckedChange={() => setSelectedTopicIds(toggleSelection(selectedTopicIds, topic.id))} className="mr-2" />
                        <Label htmlFor={`topic-${topic.id}`} className="cursor-pointer flex-1">{topic.title}</Label>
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
                            <span>{renderSelectedItemsText(selectedDifficulties, [{id: 'easy', title: 'Easy'}, {id: 'medium', title: 'Medium'}, {id: 'hard', title: 'Hard'}].filter(d => selectedDifficulties.has(d.id)), "Select difficulties...")}</span>
                            <ChevronDown className="h-4 w-4 opacity-50" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                        {['easy', 'medium', 'hard'].map(d => (
                            <DropdownMenuItem key={d} onSelect={(e) => e.preventDefault()}>
                                <Checkbox id={`diff-${d}`} checked={selectedDifficulties.has(d)} onCheckedChange={() => setSelectedDifficulties(toggleSelection(selectedDifficulties, d))} className="mr-2" />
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
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="30">30</SelectItem>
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
      )}

      {/* If testState is 'in_progress', render the ActiveTestSession component */}
      {testState === 'in_progress' && (
        <ActiveTestSession 
          questions={questions} 
          onFinish={() => {
            // This is the fix. We only need to change the test state and clear the questions.
            setTestState('settings');
            setQuestions([]);
          }} 
        />
      )}
    </div>
  );
}