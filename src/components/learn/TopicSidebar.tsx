'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Circle, CheckCircle2, ChevronDown } from 'lucide-react';
import { GroupedTopics } from '@/app/(app)/learn/LearnPageClient'; // Import the new type

type UserProgress = { topic_id: string; level: string; };

interface TopicSidebarProps {
  groupedTopics: GroupedTopics[];
  userProgress: UserProgress[];
}

export default function TopicSidebar({ groupedTopics, userProgress }: TopicSidebarProps) {
  const pathname = usePathname();
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const completedTopics = new Set(
    userProgress
      .filter(p => p.level === 'completed' || p.level === 'advanced_completed')
      .map(p => p.topic_id)
  );

  // Updated function name for clarity, but logic is the same
  const handleToggleGroup = (skillModuleName: string) => {
    setOpenCategory(openCategory === skillModuleName ? null : skillModuleName);
  };
  
  // --- UPDATED LOGIC TO AUTO-OPEN GROUP ---
  useEffect(() => {
    if (groupedTopics && groupedTopics.length > 0) {
      // Find which group contains the active topic
      const activeTopicId = pathname.split('/').pop();
      let activeGroup: GroupedTopics | undefined;
      if (activeTopicId) {
        activeGroup = groupedTopics.find(g => g.topics.some(t => t.id === activeTopicId));
      }

      // If we found the group and it's not already open, open it
      if (activeGroup && openCategory !== activeGroup.skill_module_name) {
        setOpenCategory(activeGroup.skill_module_name);
      }
    }
  // This dependency array is fine. We add openCategory to allow programmatic closing/opening.
  }, [groupedTopics, pathname]);
  // --- END OF UPDATED LOGIC ---

  return (
    <aside className="hidden md:flex flex-col w-72 border-r bg-muted/30 shrink-0">
      <div className="flex-1 py-2 overflow-y-auto">
        <h2 className="px-4 py-2 text-lg font-semibold tracking-tight">Your Roadmap</h2>
        <nav className="grid items-start px-2 text-sm font-medium">
          {/* Check if groups exist before mapping */}
          {groupedTopics && groupedTopics.length > 0 ? (
            groupedTopics.map((group) => (
              <div key={group.skill_module_name} className="py-2"> {/* Use skill_module_name */}
                <button
                  onClick={() => handleToggleGroup(group.skill_module_name)} // Use skill_module_name
                  className="flex items-center justify-between w-full rounded-lg px-3 py-2.5 text-left font-semibold transition-all hover:bg-accent"
                >
                  <span>{group.skill_module_name}</span> {/* Use skill_module_name */}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${openCategory === group.skill_module_name ? 'rotate-180' : ''}`} // Use skill_module_name
                  />
                </button>
                {openCategory === group.skill_module_name && ( // Use skill_module_name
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
            ))
          ) : (
            <p className="px-4 py-2 text-sm text-muted-foreground">Your roadmap is empty.</p>
          )}
        </nav>
      </div>
    </aside>
  );
}