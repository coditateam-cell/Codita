// src/app/practice/page.tsx (Updated)
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import TheoryQuestion from '@/components/learn/TheoryQuestion';
import CodingQuestion from '@/components/learn/CodingQuestion';
import { Loader2, Search, Bookmark, BookmarkCheck } from 'lucide-react';
import { toast, Toaster } from 'sonner';

// ... (Question type definition remains the same)
type Question = { id: string; question_type: 'theory' | 'coding'; difficulty: string; question_text: string; topic: { title: string } | null; options: any; correct_answer: string; explanation: string; code_stub?: string | null; };

export default function PracticePage() {
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [savedQuestionIds, setSavedQuestionIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [difficultyFilter, setDifficultyFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      // Fetch both all questions and saved questions in parallel
      const [questionsRes, savedRes] = await Promise.all([
        fetch('/api/questions'),
        fetch('/api/save')
      ]);
      const questionsData = await questionsRes.json();
      const savedData = await savedRes.json();
      
      setAllQuestions(questionsData);
      setFilteredQuestions(questionsData);
      setSavedQuestionIds(new Set(savedData.map((q: Question) => q.id)));
      setIsLoading(false);
    };
    fetchData();
  }, []);
  
  // ... (useEffect for filtering remains the same) ...
  useEffect(() => { let questions = [...allQuestions]; if (difficultyFilter !== 'all') { questions = questions.filter(q => q.difficulty === difficultyFilter); } setFilteredQuestions(questions); }, [difficultyFilter, allQuestions]);

  const handleSaveToggle = async (questionId: string) => {
    const isSaved = savedQuestionIds.has(questionId);
    const originalSavedIds = new Set(savedQuestionIds);

    // Optimistic UI update
    const newSavedIds = new Set(originalSavedIds);
    if (isSaved) {
      newSavedIds.delete(questionId);
    } else {
      newSavedIds.add(questionId);
    }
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
      setSavedQuestionIds(originalSavedIds); // Revert on error
    }
  };


  return (
    <div className="container mx-auto p-6 lg:p-8">
      <Toaster richColors />
      <Card>
        {/* ... (CardHeader and Filter Controls remain the same) ... */}
        <CardContent>
          <div className="space-y-4">
            {filteredQuestions.map(question => {
              const isSaved = savedQuestionIds.has(question.id);
              return (
                <div key={question.id} className="flex items-center gap-4 p-4 border rounded-lg">
                  <Dialog>
                    <DialogTrigger asChild>
                      <div className="flex-1 hover:bg-gray-50 cursor-pointer">
                        <p className="font-medium">{question.question_text.substring(0, 100)}...</p>
                        <span className="text-xs text-gray-500">{question.topic?.title || 'General'}</span>
                      </div>
                    </DialogTrigger>
                    {/* ... (DialogContent for solving remains the same) ... */}
                  </Dialog>
                  <span className="text-xs font-semibold uppercase px-2 py-1 bg-gray-200 text-gray-700 rounded-md">{question.difficulty}</span>
                  <Button variant="ghost" size="icon" onClick={() => handleSaveToggle(question.id)}>
                    {isSaved ? <BookmarkCheck className="h-5 w-5 text-blue-600" /> : <Bookmark className="h-5 w-5 text-gray-500" />}
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}