// src/app/practice/page.tsx (Updated)
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Bookmark, BookmarkCheck, CheckCircle } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Label } from '@/components/ui/label';
import PracticeQuestionDialog from '@/components/practice/PracticeQuestionDialog';

// Type definitions
type Topic = { id: string; title: string; };
// FIX: Define more specific types
type Question = {
  id: string;
  question_type: 'theory' | 'coding';
  difficulty: string;
  question_text: string;
  topic: Topic | null;
  options: { [key: string]: string } | null; // Assuming options might be null for coding Qs
  correct_answer: string;
  explanation: string;
  code_stub?: string | null;
};
type Attempt = { question_id: string; is_correct: boolean; };
// FIX: Define type for saved question ID from API
type SavedQuestionId = { id: string };

export default function PracticePage() {
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [savedQuestionIds, setSavedQuestionIds] = useState<Set<string>>(new Set());
  const [attemptedQuestions, setAttemptedQuestions] = useState<Map<string, boolean>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  
  const [topicFilter, setTopicFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const [questionsRes, savedRes, topicsRes, attemptsRes] = await Promise.all([
        fetch('/api/questions'),
        fetch('/api/save?type=questions'),
        fetch('/api/topics'),
        fetch('/api/question-attempts')
      ]);
      const questionsData = await questionsRes.json();
      const savedData = await savedRes.json();
      const topicsData = await topicsRes.json();
      const attemptsData = await attemptsRes.json();

      setAllQuestions(questionsData);
      setFilteredQuestions(questionsData);
      setTopics(topicsData);
      setSavedQuestionIds(new Set(savedData.map((q: SavedQuestionId) => q.id)));
      setAttemptedQuestions(new Map(attemptsData.map((a: Attempt) => [a.question_id, a.is_correct])));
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
    const isCurrentlySaved = savedQuestionIds.has(questionId);
    const originalSavedIds = new Set(savedQuestionIds);

    // Optimistic UI update
    const newSavedIds = new Set(originalSavedIds);
    if (isCurrentlySaved) {
      newSavedIds.delete(questionId);
    } else {
      newSavedIds.add(questionId);
    }
    setSavedQuestionIds(newSavedIds);

    try {
      const response = await fetch('/api/save', {
        method: isCurrentlySaved ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId }),
      });
      if (!response.ok) throw new Error("API request failed");
      toast.success(isCurrentlySaved ? 'Question unsaved!' : 'Question saved!');
    } catch {
      toast.error('Something went wrong.');
      setSavedQuestionIds(originalSavedIds); // Rollback on error
    }
  };

  const handleAttempt = (questionId: string, isCorrect: boolean) => {
    setAttemptedQuestions(prev => new Map(prev).set(questionId, isCorrect));
  };

  const stats = useMemo(() => {
    const attemptedIds = new Set(attemptedQuestions.keys());
    const attempted = allQuestions.filter(q => attemptedIds.has(q.id));
    return {
        total: attempted.length,
        theory: attempted.filter(q => q.question_type === 'theory').length,
        coding: attempted.filter(q => q.question_type === 'coding').length,
        easy: attempted.filter(q => q.difficulty === 'easy').length,
        medium: attempted.filter(q => q.difficulty === 'medium').length,
        hard: attempted.filter(q => q.difficulty === 'hard').length,
    };
  }, [attemptedQuestions, allQuestions]);

  return (
    <div className="container mx-auto p-6 lg:p-8">
      <Toaster richColors />
      <Card>
        <CardHeader>
          <CardTitle>Practice Question Bank</CardTitle>
          <CardDescription>
            Practice questions from your active career path. Use the filters to drill down.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard title="Total Attempted" value={stats.total} />
            <StatCard title="Theory" value={stats.theory} />
            <StatCard title="Coding" value={stats.coding} />
            <div className="flex items-center justify-around p-4 border rounded-lg bg-muted/50">
                <StatPill label="Easy" value={stats.easy} />
                <StatPill label="Medium" value={stats.medium} />
                <StatPill label="Hard" value={stats.hard} />
            </div>
          </div>

          {/* --- THIS IS THE FIX --- */}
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
          {/* --- END OF FIX --- */}
          
          <div className="space-y-4">
            {isLoading ? (
              <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin"/></div>
            ) : filteredQuestions.length === 0 ? (
              <p className="text-center text-muted-foreground p-8">No questions found for the selected filters.</p>
            ) : (
              filteredQuestions.map(question => {
                const isSaved = savedQuestionIds.has(question.id);
                const attemptStatus = attemptedQuestions.get(question.id);
                return (
                  <div key={question.id} className="flex items-center gap-4 p-4 border rounded-lg">
                    {attemptStatus !== undefined && (
                        <CheckCircle className={`h-5 w-5 flex-shrink-0 ${attemptStatus ? 'text-green-500' : 'text-yellow-500'}`} />
                    )}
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

      <PracticeQuestionDialog
        isOpen={!!selectedQuestion}
        onOpenChange={(isOpen) => !isOpen && setSelectedQuestion(null)}
        question={selectedQuestion as any}
        onAttempt={handleAttempt}
      />
    </div>
  );
}

// Helper components for stats display
function StatCard({ title, value }: { title: string, value: number }) {
    return (
        <div className="p-4 border rounded-lg text-center">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold">{value}</p>
        </div>
    );
}
function StatPill({ label, value }: { label: string, value: number }) {
    return (
        <div className="text-center">
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
        </div>
    );
}