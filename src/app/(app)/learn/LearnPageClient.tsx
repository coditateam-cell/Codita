'use client';

import { useState, useEffect } from 'react';
import TopicSidebar from '@/components/learn/TopicSidebar';
import CodeScratchpad from '@/components/learn/CodeScratchpad';
import { Loader2 } from 'lucide-react';
import { usePathname } from 'next/navigation';

// These types must match the server
export type GroupedTopics = {
  skill_module_name: string;
  topics: { id: string; title: string; order_number: number }[];
  skill_module_order: number;
};
type UserProgress = { topic_id: string; level: string };

export default function LearnPageClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [groupedTopics, setGroupedTopics] = useState<GroupedTopics[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null); // For debugging
  const pathname = usePathname();

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      setError(null);

      try {
        // Fetch from our new API route
        const response = await fetch('/api/learn/sidebar-data');
        
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'Failed to fetch sidebar data');
        }

        const data = await response.json();
        
        setGroupedTopics(data.groupedTopics || []);
        setUserProgress(data.userProgress || []);

      } catch (err) {
        console.error('Error fetching from /api/learn/sidebar-data:', err);
        setError((err as Error).message);
      }
      
      setIsLoading(false);
    }
    fetchData();
  }, []); // This will only run once when the page loads

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // If the API route threw an error, show it
  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="rounded-md border border-red-500 bg-red-50 p-4 text-red-700">
          <h3 className="font-semibold">Error Loading Roadmap</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }
  
  const isLearnTab = pathname.startsWith('/learn');

  return (
    <>
      <TopicSidebar groupedTopics={groupedTopics} userProgress={userProgress} />
      <main className="flex-1 bg-background relative">{children}</main>
      {isLearnTab && <CodeScratchpad />}
    </>
  );
}