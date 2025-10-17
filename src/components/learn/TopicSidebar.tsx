// src/components/learn/TopicSidebar.tsx (Enhanced UI)
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Circle, CheckCircle2, ChevronDown } from 'lucide-react';
import { GroupedTopics } from '@/app//(app)/learn/LearnPageClient'; // Assuming type is exported from here

type UserProgress = { topic_id: string; level: string; };

interface TopicSidebarProps {
  groupedTopics: GroupedTopics[];
  userProgress: UserProgress[];
}

export default function TopicSidebar({ groupedTopics, userProgress }: TopicSidebarProps) {
  const pathname = usePathname();
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  // --- THIS IS THE FIX ---
  // Only count a topic as "completed" if its level is explicitly set.
  const completedTopics = new Set(
    userProgress
      .filter(p => p.level === 'completed' || p.level === 'advanced_completed')
      .map(p => p.topic_id)
  );
  // --- END OF FIX ---

  const handleToggleCategory = (category: string) => {
    setOpenCategory(openCategory === category ? null : category);
  };
  
  // Effect to auto-open the category of the active topic
  useEffect(() => {
    if (groupedTopics && groupedTopics.length > 0) {
      const activeTopic = groupedTopics.flatMap(g => g.topics).find(t => pathname === `/learn/${t.id}`);
      if (activeTopic && openCategory !== activeTopic.category) {
        setOpenCategory(activeTopic.category);
      }
    }
  // The dependency array is intentionally limited to avoid re-closing the accordion on navigation
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupedTopics, pathname]);

  return (
    <aside className="hidden md:flex flex-col w-72 border-r bg-muted/30 shrink-0">
      <div className="flex-1 py-2 overflow-y-auto">
        <h2 className="px-4 py-2 text-lg font-semibold tracking-tight">Your Roadmap</h2>
        <nav className="grid items-start px-2 text-sm font-medium">
          {groupedTopics && groupedTopics.map((group) => (
            <div key={group.category} className="py-2">
              <button
                onClick={() => handleToggleCategory(group.category)}
                className="flex items-center justify-between w-full rounded-lg px-3 py-2.5 text-left font-semibold transition-all hover:bg-accent"
              >
                <span>{group.category}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${openCategory === group.category ? 'rotate-180' : ''}`}
                />
              </button>
              {openCategory === group.category && (
                <div className="pl-4 mt-2 space-y-1 border-l-2 ml-4">
                  {group.topics.map((topic) => {
                    const isCompleted = completedTopics.has(topic.id);
                    const isActive = pathname === `/learn/${topic.id}`;
                    return (
                      <Link
                        key={topic.id}
                        href={`/learn/${topic.id}`}
                        className={`flex items-center gap-3 rounded-md px-3 py-2 transition-all ${
                          isActive 
                            ? 'bg-primary text-primary-foreground' 
                            : isCompleted 
                            ? 'text-muted-foreground hover:text-foreground'
                            : 'text-foreground/70 hover:text-foreground'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Circle className="h-4 w-4 text-muted-foreground/50 fill-current" />}
                        <span className="flex-1">{topic.title}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}