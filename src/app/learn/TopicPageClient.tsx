// src/app/learn/TopicPageClient.tsx (Enhanced UI)
'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, Bookmark, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ContentBlockRenderer from '@/components/learn/ContentBlockRenderer';
import TopicActions from '@/components/learn/TopicActions';

// Type definitions (assuming they are in the same file or imported)
type Topic = { id: string; title: string; };
type ContentBlock = { id: string; block_type: 'text' | 'code' | 'table'; block_data: any; };
type NavTopic = { id: string; title: string; } | null;

export interface TopicPageClientProps { // Exported for use in page.tsx
  topic: Topic;
  contentBlocks: ContentBlock[];
  assignmentQuestions: any[];
  testQuestions: any[];
  topicProgress: any;
  previousTopic: NavTopic;
  nextTopic: NavTopic;
}

export default function TopicPageClient({
  topic,
  contentBlocks,
  assignmentQuestions,
  testQuestions,
  topicProgress,
  previousTopic,
  nextTopic,
}: TopicPageClientProps) {

  // Placeholder functions for actions
  const handleSave = () => alert("This topic has been saved!");
  const handleNotes = () => alert("Notes panel would open here!");

  return (
    <div className="flex flex-col h-full bg-background">
      {/* 1. Sticky Top Bar */}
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
          <Button variant="ghost" size="sm" onClick={handleNotes}><FileText className="mr-2 h-4 w-4"/> Notes</Button>
          <Button variant="ghost" size="sm" onClick={handleSave}><Bookmark className="mr-2 h-4 w-4"/> Save</Button>
          {nextTopic ? (
            <Link href={`/learn/${nextTopic.id}`} title={nextTopic.title}>
              <Button variant="outline" size="icon"><ArrowRight className="h-4 w-4" /></Button>
            </Link>
          ) : (
            <Button variant="outline" size="icon" disabled><ArrowRight className="h-4 w-4" /></Button>
          )}
        </div>
      </div>

      {/* 2. Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className={
            `prose prose-lg dark:prose-invert max-w-none 
            prose-headings:font-bold prose-headings:text-foreground 
            prose-p:text-foreground/80 
            prose-strong:text-primary 
            prose-li:marker:text-primary`
          }>
            {contentBlocks && contentBlocks.length > 0 ? (
                contentBlocks.map((block) => (
                    <ContentBlockRenderer key={block.id} block={block} />
                ))
            ) : (
                <div className="text-center py-16">
                    <p className="text-muted-foreground">Content for this topic is not available yet.</p>
                </div>
            )}
          </div>

          {/* 3. Key Takeaways Section */}
          <div className="mt-12 p-6 rounded-lg bg-muted/50 border">
              <h3 className="font-bold text-lg mb-2">Key Takeaways</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>This is a placeholder for key summary points.</li>
                  <li>You learned about variables and how to name them.</li>
                  <li>You saw examples of different data types in Python.</li>
              </ul>
          </div>
          
          {/* 4. Assignments & Tests Section */}
          <TopicActions 
            topic={topic}
            topicId={topic.id} 
            assignmentQuestions={assignmentQuestions ?? []}
            testQuestions={testQuestions ?? []}
            topicProgress={topicProgress} 
          />

          {/* 5. Recommended Next Steps */}
          {nextTopic && (
            <div className="mt-12 text-center border-t pt-8">
                <p className="text-sm text-muted-foreground mb-4">You're doing great! Ready for the next step?</p>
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
  );
}