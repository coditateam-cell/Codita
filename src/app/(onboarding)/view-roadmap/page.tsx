// src/app/(onboarding)/view-roadmap/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRight } from 'lucide-react';
import { Toaster } from 'sonner';
import { motion } from 'framer-motion';
import Link from 'next/link';

type Topic = { id: string; title: string; category: string; order_number: number; };
type GroupedRoadmap = Record<string, { topics: Topic[], order_number: number }>;

export default function ViewRoadmapPage() {
  const [groupedRoadmap, setGroupedRoadmap] = useState<GroupedRoadmap | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push('/login');

      const { data: userRoadmap, error } = await supabase
        .from('user_roadmap_topics')
        .select(`topics (id, title, category, order_number)`)
        .eq('user_id', user.id)
        .order('sequence', { ascending: true });

      if (error) {
        console.error('Error fetching roadmap:', error);
        setIsLoading(false);
        return;
      }
      
      const groups = userRoadmap?.reduce((acc, item) => {
        const topic = item.topics as any; 
        if (topic) {
          const category = topic.category;
          if (!acc[category]) {
            acc[category] = { topics: [], order_number: topic.order_number };
          }
          acc[category].topics.push(topic);
        }
        return acc;
      }, {} as GroupedRoadmap);
      
      setGroupedRoadmap(groups);
      setIsLoading(false);
    }
    fetchData();
  }, [router]);

  const mainTopics = groupedRoadmap 
    ? Object.keys(groupedRoadmap).sort((a, b) => groupedRoadmap[a].order_number - groupedRoadmap[b].order_number) 
    : [];

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <main className="p-6 lg:p-10">
      <Toaster richColors />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }}>
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold">Here is Your Personalized Roadmap</h1>
          <p className="text-muted-foreground mt-2">This is the custom learning path we've built just for you. Let's get started!</p>
        </div>
        
        <div className="max-w-3xl mx-auto">
          <ul className="space-y-4">
            {mainTopics.map((category, index) => (
              <li key={category} className="p-6 border rounded-lg bg-card shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-xl">
                    {index + 1}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{category}</h2>
                    <p className="text-muted-foreground">Contains {groupedRoadmap![category].topics.length} sub-topics</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 text-center">
            <p className="text-lg text-muted-foreground mb-4">
                You can always customize this later from the "Roadmap" tab in your dashboard.
            </p>
            <Button asChild size="lg">
                <Link href="/set-schedule">
                    Continue to Set Your Schedule <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
            </Button>
        </div>
      </motion.div>
    </main>
  );
}