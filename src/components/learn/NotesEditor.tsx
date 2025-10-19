// src/components/learn/NotesEditor.tsx (Updated)
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { Loader2, Save, X, Minus } from 'lucide-react';
import { toast } from 'sonner';

interface NotesEditorProps {
  topicId: string;
  topicTitle: string;
  onClose: () => void;
  onSave?: () => void;
}

// FIX: Define type for the note object from API
type Note = {
  topic_id: string;
  note_content: string;
  // Add other properties if returned by the API
};

export default function NotesEditor({ topicId, topicTitle, onClose, onSave }: NotesEditorProps) {
  const [noteContent, setNoteContent] = useState('');
  const [initialContent, setInitialContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await fetch('/api/notes');
        const notes: Note[] = await response.json();
        const existingNote = notes.find((n: Note) => n.topic_id === topicId);
        if (existingNote) {
          setNoteContent(existingNote.note_content);
          setInitialContent(existingNote.note_content);
        }
      } catch (error) {
        console.error("Failed to fetch existing note:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchNote();
  }, [topicId]);

  const handleSaveNote = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, note_content: noteContent }),
      });
      if (!response.ok) throw new Error("Failed to save note.");
      toast.success("Note saved successfully!");
      setInitialContent(noteContent);
      if (onSave) onSave();
    } catch { // FIX: Prefix unused variable
      toast.error("An error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isMinimized) {
    return (
      <Card className="fixed bottom-4 right-4 w-80 shadow-2xl z-50 animate-in fade-in-0 slide-in-from-bottom-4">
        <CardHeader className="flex flex-row items-center justify-between p-3">
          <CardTitle className="text-base truncate">Notes: {topicTitle}</CardTitle>
          <Button variant="ghost" size="icon" onClick={() => setIsMinimized(false)}>
            <Minus className="h-4 w-4 rotate-90" />
          </Button>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 w-96 shadow-2xl z-50 flex flex-col max-h-[70vh] animate-in fade-in-0 slide-in-from-bottom-4">
      <CardHeader className="flex flex-row items-center justify-between p-3 border-b cursor-grab active:cursor-grabbing">
        <CardTitle className="text-base">Notes: {topicTitle}</CardTitle>
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={() => setIsMinimized(true)}>
            <Minus className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <RichTextEditor content={noteContent} onChange={setNoteContent} variant="simple" />
        )}
      </CardContent>
      <CardFooter className="p-3 border-t">
        <Button onClick={handleSaveNote} disabled={isSaving || noteContent === initialContent} className="w-full">
          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Note
        </Button>
      </CardFooter>
    </Card>
  );
}