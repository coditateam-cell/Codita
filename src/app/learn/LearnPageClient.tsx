// src/app/learn/LearnPageClient.tsx (With Correct Sorting)
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import TopicSidebar from '@/components/learn/TopicSidebar';
import { Loader2 } from 'lucide-react';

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

        // Group the topics by category
        const groups = roadmapTopics.reduce((acc, topic) => {
          let group = acc.find(g => g.category === topic.category);
          if (group) {
            group.topics.push(topic);
          } else {
            // When creating a group, store the order_number of its first topic
            acc.push({ category: topic.category, topics: [topic], order_number: topic.order_number });
          }
          return acc;
        }, [] as GroupedTopics[]);
        
        // --- THIS IS THE FIX ---
        // 1. Sort the topics within each group by their order_number
        groups.forEach(group => {
          group.topics.sort((a, b) => a.order_number - b.order_number);
        });

        // 2. Sort the main groups themselves based on the order_number we stored
        groups.sort((a, b) => a.order_number - b.order_number);
        // --- END OF FIX ---
        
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

  return (
    <>
      <TopicSidebar groupedTopics={groupedTopics} userProgress={userProgress} />
      <main className="flex-1 p-6 lg:p-8 bg-white">
        {children}
      </main>
    </>
  );
}