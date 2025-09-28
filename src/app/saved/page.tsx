// src/app/saved/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, BookmarkX } from 'lucide-react';
import { Toaster, toast } from 'sonner';

type Question = { id: string; question_text: string; topic: { title: string } | null; };

export default function SavedPage() {
  const [savedQuestions, setSavedQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSavedQuestions();
  }, []);
  
  const fetchSavedQuestions = async () => {
    setIsLoading(true);
    const response = await fetch('/api/save');
    const data = await response.json();
    setSavedQuestions(data);
    setIsLoading(false);
  };

  const handleUnsave = async (questionId: string) => {
    try {
      await fetch('/api/save', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId }),
      });
      toast.success('Question unsaved!');
      fetchSavedQuestions(); // Refresh the list
    } catch (error) {
      toast.error('Something went wrong.');
    }
  };

  return (
    <div className="container mx-auto p-6 lg:p-8">
      <Toaster richColors />
      <Card>
        <CardHeader>
          <CardTitle>Your Saved Questions</CardTitle>
          <p className="text-gray-500">Review questions you've saved for later practice.</p>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : savedQuestions.length === 0 ? (
            <p className="text-center text-gray-500">You haven't saved any questions yet.</p>
          ) : (
            <div className="space-y-4">
              {savedQuestions.map(question => (
                <div key={question.id} className="flex justify-between items-center p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">{question.question_text.substring(0, 100)}...</p>
                    <span className="text-xs text-gray-500">{question.topic?.title || 'General'}</span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleUnsave(question.id)}>
                    <BookmarkX className="h-5 w-5 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}