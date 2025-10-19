// src/app/saved/page.tsx (Corrected)
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, BookmarkX, Book, FileText, HelpCircle, Trash2 } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import Link from 'next/link';
import NotesEditor from '@/components/learn/NotesEditor';
import PracticeQuestionDialog from '@/components/practice/PracticeQuestionDialog';

// Type definitions
type SavedQuestion = { id: string; question_text: string; topic: { id: string, title: string } | null; question_type: 'theory' | 'coding'; difficulty: string; options: { [key: string]: string } | null; correct_answer: string; explanation: string; code_stub?: string | null; };
type SavedTopic = { id: string; title: string; category: string; };
type SavedNote = { topic_id: string; note_content: string; last_updated_at: string; topic: { id: string; title: string; } };

export default function SavedPage() {
  const [savedQuestions, setSavedQuestions] = useState<SavedQuestion[]>([]);
  const [savedTopics, setSavedTopics] = useState<SavedTopic[]>([]);
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingNote, setEditingNote] = useState<SavedNote | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<SavedQuestion | null>(null);

  useEffect(() => {
    fetchSavedItems();
  }, []);
  
  const fetchSavedItems = async () => {
    setIsLoading(true);
    try {
        const [questionsRes, topicsRes, notesRes] = await Promise.all([
            fetch('/api/save?type=questions'),
            fetch('/api/save?type=topics'),
            fetch('/api/notes')
        ]);
        const questionsData = await questionsRes.json();
        const topicsData = await topicsRes.json();
        const notesData = await notesRes.json();
        setSavedQuestions(questionsData);
        setSavedTopics(topicsData);
        setSavedNotes(notesData);
    } catch {
        toast.error("Failed to load saved items.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleUnsave = async (id: string, type: 'question' | 'topic') => {
    try {
      await fetch('/api/save', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(type === 'question' ? { questionId: id } : { topicId: id }),
      });
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} unsaved!`);
      fetchSavedItems();
    } catch {
      toast.error('Something went wrong.');
    }
  };

  const handleRemoveNote = async (topicId: string) => {
    try {
      const response = await fetch(`/api/notes/${topicId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error("Failed to delete note.");
      toast.success("Note removed!");
      fetchSavedItems();
    } catch {
      toast.error("Something went wrong while removing the note.");
    }
  };

  return (
    <>
      <div className="container mx-auto p-6 lg:p-8">
        <Toaster richColors />
        <Card>
          <CardHeader>
            <CardTitle>Your Saved Items</CardTitle>
            <CardDescription>Review questions, topics, and notes you&apos;ve saved for later.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center h-40">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <Tabs defaultValue="questions" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="questions"><HelpCircle className="mr-2 h-4 w-4"/> Questions ({savedQuestions.length})</TabsTrigger>
                      <TabsTrigger value="topics"><Book className="mr-2 h-4 w-4"/> Topics ({savedTopics.length})</TabsTrigger>
                      <TabsTrigger value="notes"><FileText className="mr-2 h-4 w-4"/> Notes ({savedNotes.length})</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="questions" className="mt-4">
                      {savedQuestions.length === 0 ? (
                          <p className="text-center text-muted-foreground p-8">You haven&apos;t saved any questions yet.</p>
                      ) : (
                          <div className="space-y-4">
                          {savedQuestions.map(question => (
                              <div key={question.id} className="flex justify-between items-center p-4 border rounded-lg">
                                <button onClick={() => setSelectedQuestion(question)} className="flex-1 text-left group">
                                  <p className="font-medium group-hover:underline">{question.question_text.substring(0, 100)}...</p>
                                  <span className="text-xs text-muted-foreground">{question.topic?.title || 'General'}</span>
                                </button>
                                <Button variant="ghost" size="icon" onClick={() => handleUnsave(question.id, 'question')}>
                                    <BookmarkX className="h-5 w-5 text-red-500" />
                                </Button>
                              </div>
                          ))}
                          </div>
                      )}
                  </TabsContent>

                  <TabsContent value="topics" className="mt-4">
                      {savedTopics.length === 0 ? (
                          <p className="text-center text-muted-foreground p-8">You haven&apos;t saved any topics yet.</p>
                      ) : (
                          <div className="space-y-4">
                          {savedTopics.map(topic => (
                              <div key={topic.id} className="flex justify-between items-center p-4 border rounded-lg">
                                  <Link href={`/learn/${topic.id}`} className="flex-1">
                                      <p className="font-medium">{topic.title}</p>
                                      <span className="text-xs text-muted-foreground">{topic.category}</span>
                                  </Link>
                                  <Button variant="ghost" size="icon" onClick={() => handleUnsave(topic.id, 'topic')}>
                                      <BookmarkX className="h-5 w-5 text-red-500" />
                                  </Button>
                              </div>
                          ))}
                          </div>
                      )}
                  </TabsContent>

                  <TabsContent value="notes" className="mt-4">
                     {savedNotes.length === 0 ? (
                          <p className="text-center text-muted-foreground p-8">You haven&apos;t saved any notes yet.</p>
                      ) : (
                          <div className="space-y-4">
                          {savedNotes.map(note => (
                              <div key={note.topic_id} className="flex justify-between items-center p-4 border rounded-lg">
                                  <Link href={`/learn/${note.topic.id}?openNotes=true`} className="flex-1 group">
                                      <h3 className="font-semibold group-hover:underline">{note.topic.title}</h3>
                                      <div 
                                          className="prose prose-sm dark:prose-invert max-w-none mt-2 text-muted-foreground line-clamp-3" 
                                          dangerouslySetInnerHTML={{ __html: note.note_content }}
                                      />
                                      <p className="text-xs text-muted-foreground mt-2">Last updated: {new Date(note.last_updated_at).toLocaleDateString()}</p>
                                  </Link>
                                  <Button variant="ghost" size="icon" onClick={() => handleRemoveNote(note.topic_id)}>
                                      <Trash2 className="h-5 w-5 text-red-500" />
                                  </Button>
                              </div>
                          ))}
                          </div>
                      )}
                  </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
      
      <PracticeQuestionDialog
        isOpen={!!selectedQuestion}
        onOpenChange={(isOpen) => !isOpen && setSelectedQuestion(null)}
        question={selectedQuestion}
        onAttempt={() => {}} // This is the fix
      />

      {editingNote && (
        <NotesEditor 
            topicId={editingNote.topic.id} 
            topicTitle={editingNote.topic.title} 
            onClose={() => setEditingNote(null)}
            onSave={() => {
                setEditingNote(null);
                fetchSavedItems();
            }}
        />
      )}
    </>
  );
}