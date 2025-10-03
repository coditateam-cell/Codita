// src/app/practice/page.tsx (Corrected and Final Version)
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Bookmark, BookmarkCheck } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Label } from '@/components/ui/label';
import PracticeQuestionDialog from '@/components/practice/PracticeQuestionDialog';

// Type definitions
type Topic = { id: string; title: string; };
type Question = { 
    id: string; 
    question_type: 'theory' | 'coding'; 
    difficulty: string; 
    question_text: string; 
    topic: Topic | null; 
    options: any; 
    correct_answer: string; 
    explanation: string; 
    code_stub?: string | null; 
};

export default function PracticePage() {
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [savedQuestionIds, setSavedQuestionIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  
  const [topicFilter, setTopicFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // State for the dialog
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const [questionsRes, savedRes, topicsRes] = await Promise.all([
        fetch('/api/questions'),
        fetch('/api/save'),
        fetch('/api/topics')
      ]);
      const questionsData = await questionsRes.json();
      const savedData = await savedRes.json();
      const topicsData = await topicsRes.json();
      setAllQuestions(questionsData);
      setFilteredQuestions(questionsData);
      setTopics(topicsData);
      setSavedQuestionIds(new Set(savedData.map((q: any) => q.id)));
      setIsLoading(false);
    };
    fetchData();
  }, []);
  
  useEffect(() => {
    let questions = [...allQuestions];
    if (topicFilter !== 'all') {
      questions = questions.filter(q => q.topic?.id === topicFilter);
    }
    if (difficultyFilter !== 'all') {
      questions = questions.filter(q => q.difficulty === difficultyFilter);
    }
    if (typeFilter !== 'all') {
      questions = questions.filter(q => q.question_type === typeFilter);
    }
    setFilteredQuestions(questions);
  }, [topicFilter, difficultyFilter, typeFilter, allQuestions]);

  const handleSaveToggle = async (questionId: string) => {
    const isSaved = savedQuestionIds.has(questionId);
    const originalSavedIds = new Set(savedQuestionIds);
    const newSavedIds = new Set(originalSavedIds);
    if (isSaved) newSavedIds.delete(questionId);
    else newSavedIds.add(questionId);
    setSavedQuestionIds(newSavedIds);
    try {
      await fetch('/api/save', {
        method: isSaved ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId }),
      });
      toast.success(isSaved ? 'Question unsaved!' : 'Question saved!');
    } catch (error) {
      toast.error('Something went wrong.');
      setSavedQuestionIds(originalSavedIds);
    }
  };

  return (
    <div className="container mx-auto p-6 lg:p-8">
      <Toaster richColors />
      <Card>
        <CardHeader>
          <CardTitle>Practice Question Bank</CardTitle>
          <CardDescription>Hone your skills by filtering questions based on your needs.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-8 p-4 border rounded-lg">
            <div className="flex-1 space-y-2">
              <Label>Topic</Label>
              <Select value={topicFilter} onValueChange={setTopicFilter}>
                <SelectTrigger><SelectValue placeholder="Select Topic" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Topics</SelectItem>
                  {topics.map(t => <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 space-y-2">
              <Label>Difficulty</Label>
              <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                <SelectTrigger><SelectValue placeholder="Select Difficulty" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Difficulties</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                  <SelectItem value="god">God</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 space-y-2">
              <Label>Type</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger><SelectValue placeholder="Select Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="theory">Theory</SelectItem>
                  <SelectItem value="coding">Coding</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-4">
            {isLoading ? (
              <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin"/></div>
            ) : filteredQuestions.length === 0 ? (
              <p className="text-center text-muted-foreground p-8">No questions found for the selected filters.</p>
            ) : (
              filteredQuestions.map(question => {
                const isSaved = savedQuestionIds.has(question.id);
                return (
                  <div key={question.id} className="flex items-center gap-4 p-4 border rounded-lg">
                    <button onClick={() => setSelectedQuestion(question)} className="flex-1 text-left hover:bg-muted/50 p-2 rounded">
                      <p className="font-medium">{question.question_text.substring(0, 100)}...</p>
                      <span className="text-xs text-muted-foreground">{question.topic?.title || 'General'}</span>
                    </button>
                    <span className="text-xs font-semibold uppercase px-2 py-1 bg-secondary text-secondary-foreground rounded-md">{question.difficulty}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleSaveToggle(question.id)}>
                      {isSaved ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5 text-muted-foreground" />}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* This is the ONLY dialog component on the page */}
      <PracticeQuestionDialog
        isOpen={!!selectedQuestion}
        onOpenChange={(isOpen) => !isOpen && setSelectedQuestion(null)}
        question={selectedQuestion}
      />
    </div>
  );
}