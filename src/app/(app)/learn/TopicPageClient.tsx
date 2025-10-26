// src/app/(app)/learn/TopicPageClient.tsx
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation'; // Import useSearchParams
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Bookmark, FileText, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ContentBlockRenderer from '@/components/learn/ContentBlockRenderer';
import TopicActions from '@/components/learn/TopicActions';
import NotesEditor from '@/components/learn/NotesEditor';
import { toast } from 'sonner';

// FIX: Define Question type (consider moving to a types file if used elsewhere)
export type Question = {
  id: string;
  question_type: 'theory' | 'coding';
  question_text: string;
  options: { [key: string]: string };
  correct_answer: string;
  explanation: string;
  code_stub?: string | null;
};

// FIX: Define TopicProgress type
type TopicProgress = {
  assignment_completed?: boolean;
  level?: 'completed' | 'advanced_completed' | null; // Be more specific if possible
};

type Topic = {
  id: string;
  title: string;
  has_assignment: boolean;
  has_test: boolean;
  mark_complete?: boolean;
};
type ContentBlock = { id: string; block_type: 'text' | 'code' | 'table' | 'image' | 'task'; block_data: Record<string, unknown>; };
type NavTopic = { id: string; title: string; } | null;

// FIX: Define type for saved topic item from API
type SavedTopicItem = {
  id: string;
  // Add other properties if they exist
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
  const searchParams = useSearchParams(); // Get URL search parameters

  useEffect(() => {
    if (topic?.id) {
        localStorage.setItem('lastVisitedTopicId', topic.id);
    }
    
    // --- THIS IS NEW ---
    // Check if the URL requests the notes to be open
    if (searchParams.get('openNotes') === 'true') {
        setIsNotesOpen(true);
    }
    // --- END OF NEW ---

    const checkSavedStatus = async () => {
        try {
            const response = await fetch(`/api/save?type=topics`);
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({})); // Attempt to get error details
                throw new Error(errorData.error || `Failed to fetch saved status: ${response.status}`);
            }
            const savedTopics = await response.json();
            // FIX: Use SavedTopicItem type
            if (Array.isArray(savedTopics) && savedTopics.some((t: SavedTopicItem) => t.id === topic.id)) {
                setIsSaved(true);
            } else {
                // If it's not an array or doesn't contain the topic ID
                setIsSaved(false);
                // Optionally log if it wasn't an array but the request was okay
                if (!Array.isArray(savedTopics)) {
                    console.warn("Received non-array response from /api/save:", savedTopics);
                }
            }
        } catch (_error) { // FIX: Prefix unused error variable
        console.error("Could not check saved status:", _error);
        setIsSaved(false); // Default to not saved on error
    }
    };
    checkSavedStatus();

  }, [topic, searchParams]);

  const handleSaveToggle = async () => {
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
    } catch (_error: unknown) { // FIX: Use unknown or Error
        toast.error("Something went wrong.");
        setIsSaved(originalIsSaved);
    }
  };
  
  // --- Rest of the component remains the same ---
  return (
    <>
      <div className="flex flex-col h-full bg-background">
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
                  // FIX: Use ContentBlock type in map
                  contentBlocks.map((block: ContentBlock) => (
                      <ContentBlockRenderer key={block.id} block={block} />
                  ))
              ) : (
                  <div className="text-center py-16">
                      <p className="text-muted-foreground">Content for this topic is not available yet.</p>
                  </div>
              )}
            </div>
            
          {/* --- ADD CONDITIONAL RENDERING HERE --- */}
            {(topic.has_assignment || topic.has_test || topic.mark_complete) && ( // Also show actions if mark_complete is true
            <TopicActions
              topic={topic} // Pass the whole topic object
              topicId={topic.id}
              assignmentQuestions={assignmentQuestions ?? []}
              testQuestions={testQuestions ?? []}
              advancedTestQuestions={advancedTestQuestions ?? []}
              topicProgress={topicProgress}
              // Add the new prop here:
              allowManualComplete={!!topic.mark_complete} // Pass the boolean flag
            />
          )}
            {/* --- END OF CONDITIONAL RENDERING --- */}
          
      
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