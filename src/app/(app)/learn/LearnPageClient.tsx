// src/app/learn/LearnPageClient.tsx (Updated)
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import TopicSidebar from '@/components/learn/TopicSidebar';
import CodeScratchpad from '@/components/learn/CodeScratchpad'; // 1. Import the new component
import { Loader2 } from 'lucide-react';
import { usePathname } from 'next/navigation'; // Import usePathname

export type Topic = { id: string; title: string; order_number: number; category: string; };
export type GroupedTopics = { category: string; topics: Topic[]; order_number: number; };
type UserProgress = { topic_id: string; level: string; };

export default function LearnPageClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [groupedTopics, setGroupedTopics] = useState<GroupedTopics[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const pathname = usePathname(); // 2. Get the current path

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: userRoadmap } = await supabase
          .from('user_roadmap_topics')
          .select('topics(id, title, order_number, category)')
          .eq('user_id', user.id)
          .order('sequence', { ascending: true });

        const roadmapTopics = userRoadmap?.flatMap(item => item.topics).filter(Boolean) as Topic[] ?? [];

        const groups = roadmapTopics.reduce((acc, topic) => {
          const group = acc.find(g => g.category === topic.category);
          if (group) {
            group.topics.push(topic);
          } else {
            acc.push({ category: topic.category, topics: [topic], order_number: topic.order_number });
          }
          return acc;
        }, [] as GroupedTopics[]);
        
        groups.forEach(group => {
          group.topics.sort((a, b) => a.order_number - b.order_number);
        });

        groups.sort((a, b) => a.order_number - b.order_number);
        
        setGroupedTopics(groups);

        const { data: progressData } = await supabase.from('user_topic_progress').select('topic_id, level').eq('user_id', user.id);
        setUserProgress(progressData || []);
      }
      setIsLoading(false);
    }
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  // 3. Conditionally check if we are on the learn tab
  const isLearnTab = pathname.startsWith('/learn');

  return (
    <>
      <TopicSidebar groupedTopics={groupedTopics} userProgress={userProgress} />
      <main className="flex-1 bg-background relative"> {/* Added relative positioning */}
        {children}
      </main>
      {/* 4. Only render the scratchpad if we are on the learn tab */}
      {isLearnTab && <CodeScratchpad />}
    </>
  );
}