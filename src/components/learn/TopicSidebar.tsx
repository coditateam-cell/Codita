// src/components/learn/TopicSidebar.tsx (Corrected)
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Circle, CheckCircle2, ChevronDown } from 'lucide-react';
import { GroupedTopics, Topic } from '@/app/learn/LearnPageClient';

type UserProgress = { topic_id: string; level: string; };

interface TopicSidebarProps {
  groupedTopics: GroupedTopics[];
  userProgress: UserProgress[];
}

export default function TopicSidebar({ groupedTopics, userProgress }: TopicSidebarProps) {
  const pathname = usePathname();
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const completedTopics = new Set(userProgress.map(p => p.topic_id));

  const handleToggleCategory = (category: string) => {
    setOpenCategory(openCategory === category ? null : category);
  };
  
  useEffect(() => {
    if (groupedTopics && groupedTopics.length > 0) {
      const activeTopic = groupedTopics.flatMap(g => g.topics).find(t => pathname === `/learn/${t.id}`);
      if (activeTopic && openCategory !== activeTopic.category) {
        setOpenCategory(activeTopic.category);
      }
    }
  // The fix is to remove 'openCategory' from this dependency array
  }, [groupedTopics, pathname]);

  return (
    <aside className="hidden md:flex flex-col w-72 border-r bg-gray-50/50">
      <div className="flex-1 py-2">
        <h2 className="px-4 py-2 text-lg font-semibold tracking-tight">Your Roadmap</h2>
        <nav className="grid items-start px-4 text-sm font-medium">
          {groupedTopics && groupedTopics.map((group) => (
            <div key={group.category}>
              <button
                onClick={() => handleToggleCategory(group.category)}
                className="flex items-center justify-between w-full rounded-lg px-3 py-2.5 text-left font-semibold transition-all hover:bg-gray-200"
              >
                {group.category}
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${openCategory === group.category ? 'rotate-180' : ''}`}
                />
              </button>
              {openCategory === group.category && (
                <div className="pl-4 mt-1 space-y-1">
                  {group.topics.map((topic) => {
                    const isCompleted = completedTopics.has(topic.id);
                    const isActive = pathname === `/learn/${topic.id}`;
                    return (
                      <Link
                        key={topic.id}
                        href={`/learn/${topic.id}`}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                          isActive ? 'bg-gray-200 text-gray-900' : 'text-gray-500 hover:text-gray-900'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Circle className="h-4 w-4 fill-current text-gray-400" />}
                        <span>{topic.title}</span>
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