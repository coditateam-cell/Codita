// src/components/learn/TopicSidebar.tsx (Updated)
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Circle, CheckCircle2 } from 'lucide-react';

// Define the types
type Topic = { id: string; title: string; order_number: number; };
type UserProgress = { topic_id: string; level: string; };

interface TopicSidebarProps {
  topics: Topic[];
  userProgress: UserProgress[];
}

export default function TopicSidebar({ topics, userProgress }: TopicSidebarProps) {
  const pathname = usePathname();
  const completedTopics = new Set(userProgress.map(p => p.topic_id));

  return (
    <aside className="hidden lg:flex flex-col w-72 border-r bg-gray-50/50">
      {/* ... (h2 remains the same) ... */}
      <div className="flex-1 py-2">
        <nav className="grid items-start px-4 text-sm font-medium">
          {topics.map((topic) => {
            const isCompleted = completedTopics.has(topic.id);
            const isActive = pathname === `/learn/${topic.id}`;
            return (
              <Link
                key={topic.id}
                href={`/learn/${topic.id}`}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all hover:bg-gray-200 ${
                  isActive ? 'bg-gray-200 text-gray-900' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <Circle className="h-4 w-4 fill-current" />
                )}
                <span>{topic.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}