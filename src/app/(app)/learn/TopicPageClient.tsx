// src/app/(app)/learn/TopicPageClient.tsx
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Bookmark, FileText, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ContentBlockRenderer from '@/components/learn/ContentBlockRenderer';
import TopicActions from '@/components/learn/TopicActions';
import NotesEditor from '@/components/learn/NotesEditor';
import { toast } from 'sonner';

// ... (Your existing type definitions: Question, TopicProgress, Topic, etc.)
export type Question = {
  id: string;
  question_type: 'theory' | 'coding';
  question_text: string;
  options: { [key: string]: string };
  correct_answer: string;
  explanation: string;
  code_stub?: string | null;
  languages: { name: string, version: string } | null;
};
type TopicProgress = {
  assignment_completed?: boolean;
  level?: 'completed' | 'advanced_completed' | null;
};
type Topic = {
  id: string;
  title: string;
  languages: { name: string, version: string } | null;
  has_assignment: boolean;
  has_test: boolean;
  mark_complete?: boolean;
};
type ContentBlock = { id: string; block_type: 'text' | 'code' | 'table' | 'image' | 'task'; block_data: Record<string, unknown>; };
type NavTopic = { id: string; title: string; } | null;
type SavedTopicItem = {
  id: string;
};
export interface TopicPageClientProps {
  topic: Topic;
  contentBlocks: ContentBlock[];
  assignmentQuestions: Question[];
  testQuestions: Question[];
  advancedTestQuestions: Question[];
  topicProgress: TopicProgress | null;
  previousTopic: NavTopic;
  nextTopic: NavTopic;
}


export default function TopicPageClient({
  topic,
  contentBlocks,
  assignmentQuestions,
  testQuestions,
  advancedTestQuestions,
  topicProgress,
  previousTopic,
  nextTopic,
}: TopicPageClientProps) {
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const searchParams = useSearchParams();

  // --- 1. GET THE LANGUAGE NAME ---
  // --- 1. GET THE TOPIC'S LANGUAGE ---
  const languageName = topic.languages?.name || "python";
  const languageVersion = topic.languages?.version || "3.10.0"; // Default to python version

  useEffect(() => {
    // ... (your existing useEffect logic)
    if (topic?.id) {
      localStorage.setItem('lastVisitedTopicId', topic.id);
    }
    if (searchParams.get('openNotes') === 'true') {
      setIsNotesOpen(true);
    }
    const checkSavedStatus = async () => {
       try {
           const response = await fetch(`/api/save?type=topics`);
           if (!response.ok) {
               const errorData = await response.json().catch(() => ({}));
               throw new Error(errorData.error || `Failed to fetch saved status: ${response.status}`);
           }
           const savedTopics = await response.json();
           if (Array.isArray(savedTopics) && savedTopics.some((t: SavedTopicItem) => t.id === topic.id)) {
               setIsSaved(true);
           } else {
               setIsSaved(false);
               if (!Array.isArray(savedTopics)) {
                   console.warn("Received non-array response from /api/save:", savedTopics);
               }
           }
     } catch (_error) {
       console.error("Could not check saved status:", _error);
       setIsSaved(false);
     }
    };
    checkSavedStatus();
  }, [topic, searchParams]);

  const handleSaveToggle = async () => {
    // ... (your existing handleSaveToggle logic)
    const originalIsSaved = isSaved;
    setIsSaved(!originalIsSaved);
    try {
        const response = await fetch('/api/save', {
            method: originalIsSaved ? 'DELETE' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topicId: topic.id }),
        });
        if (!response.ok) throw new Error("Failed to update status");
        toast.success(originalIsSaved ? "Topic unsaved!" : "Topic saved!");
    } catch (_error: unknown) {
        toast.error("Something went wrong.");
        setIsSaved(originalIsSaved);
    }
  };
 
  return (
    <>
      <div className="flex flex-col h-full bg-background">
        {/* ... (Your existing header JSX) ... */}
        <div className="flex items-center justify-between p-4 border-b sticky top-[65px] bg-background/80 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4">
            {previousTopic ? (
              <Link href={`/learn/${previousTopic.id}`} title={previousTopic.title}>
                <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
              </Link>
            ) : (
              <Button variant="outline" size="icon" disabled><ArrowLeft className="h-4 w-4" /></Button>
            )}
            <h1 className="text-xl font-bold truncate">{topic.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsNotesOpen(true)}><FileText className="mr-2 h-4 w-4"/> Notes</Button>
            <Button variant="ghost" size="sm" onClick={handleSaveToggle}>
              {isSaved ? <BookmarkCheck className="mr-2 h-4 w-4 text-primary" /> : <Bookmark className="mr-2 h-4 w-4"/>}
              {isSaved ? 'Saved' : 'Save'}
            </Button>
            {nextTopic ? (
              <Link href={`/learn/${nextTopic.id}`} title={nextTopic.title}>
                <Button variant="outline" size="icon"><ArrowRight className="h-4 w-4" /></Button>
              </Link>
            ) : (
              <Button variant="outline" size="icon" disabled><ArrowRight className="h-4 w-4" /></Button>
            )}
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-4xl mx-auto">
            <div className="prose dark:prose-invert max-w-none">
              {contentBlocks && contentBlocks.length > 0 ? (
                contentBlocks.map((block: ContentBlock) => (
                  <ContentBlockRenderer 
                    key={block.id} 
                    block={block} 
                    // --- 2. PASS THE LANGUAGE PROP ---
                    languageName={languageName} 
                  />
                ))
              ) : (
                <div className="text-center py-16">
                  <p className="text-muted-foreground">Content for this topic is not available yet.</p>
                </div>
              )}
            </div>
            
{(topic.has_assignment || topic.has_test || topic.mark_complete) && (
  <TopicActions
    topic={topic}
    topicId={topic.id}
    assignmentQuestions={assignmentQuestions ?? []}
    testQuestions={testQuestions ?? []}
    advancedTestQuestions={advancedTestQuestions ?? []}
    topicProgress={topicProgress}
    allowManualComplete={!!topic.mark_complete}
    defaultLanguageName={languageName}
    defaultLanguageVersion={languageVersion}
  />
)}
            
            {nextTopic && (
              <div className="mt-12 text-center border-t pt-8">
                <p className="text-sm text-muted-foreground mb-4">You&apos;re doing great! Ready for the next step?</p>
                <Link href={`/learn/${nextTopic.id}`}>
                  <Button size="lg" variant="default">
                    Continue to: {nextTopic.title} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      {isNotesOpen && <NotesEditor topicId={topic.id} topicTitle={topic.title} onClose={() => setIsNotesOpen(false)} />}
    </>
  );
}