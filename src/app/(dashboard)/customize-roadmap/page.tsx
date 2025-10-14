// app/customize-roadmap/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, ChevronLeft } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import Link from 'next/link';

type Topic = { id: string; title: string };

export default function CustomizeRoadmapPage() {
  const [initialRoadmapIds, setInitialRoadmapIds] = useState<Set<string>>(new Set());
  const [allTopics, setAllTopics] = useState<Topic[]>([]);
  const [selectedTopicIds, setSelectedTopicIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push('/login');

      // Fetch all topics and the user's current roadmap in parallel
      const [{ data: allTopicsData }, { data: userRoadmapData }] = await Promise.all([
        supabase.from('topics').select('id, title').order('order_number'),
        supabase.from('user_roadmap_topics').select('topic_id').eq('user_id', user.id)
      ]);

      const roadmapIds = new Set(userRoadmapData?.map(item => item.topic_id) || []);
      
      setAllTopics(allTopicsData || []);
      setInitialRoadmapIds(roadmapIds);
      setSelectedTopicIds(roadmapIds);
      setIsLoading(false);
    }
    fetchData();
  }, [router]);

  const handleToggleTopic = (topicId: string) => {
    setSelectedTopicIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(topicId)) {
        newSet.delete(topicId);
      } else {
        newSet.add(topicId);
      }
      return newSet;
    });
  };
  
  const handleReset = () => {
    setSelectedTopicIds(initialRoadmapIds);
    toast.info('Roadmap has been reset to the default recommendation.');
  };

  // app/(dashboard)/customize-roadmap/page.tsx

  const handleDone = async () => {
    setIsSaving(true);
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      toast.error('Authentication error. Please log in again.');
      setIsSaving(false);
      return;
    }

    // --- THIS IS THE FIX ---
    // We filter allTopics to get only the selected ones, which preserves the master order.
    // Then we extract the IDs from that correctly sorted array.
    const correctlySortedTopicIds = allTopics
      .filter(topic => selectedTopicIds.has(topic.id))
      .map(topic => topic.id);
    // --- END OF FIX ---

    const promise = fetch('/api/roadmap', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      // We send the correctly sorted array of IDs
      body: JSON.stringify({ topicIds: correctlySortedTopicIds }),
    });

    toast.promise(promise, {
      loading: 'Saving your roadmap...',
      success: () => {
        router.push('/roadmap'); // Go to the roadmap page to see the result
        return 'Roadmap saved successfully!';
      },
      error: 'Failed to save roadmap. Please try again.',
    });
    
    try {
      await promise;
    } catch(e) {
      // error is handled by toast
    } finally {
      setIsSaving(false);
    }
    toast.promise(promise, {
      loading: 'Saving your roadmap...',
      success: () => {
        // ---- THIS IS THE ONLY CHANGE ----
        router.push('/set-schedule'); // Go to the new schedule page instead
        // ---------------------------------
        return 'Roadmap saved successfully! Now, let\'s set your schedule.';
      },
      error: 'Failed to save roadmap. Please try again.',
    });
    
  };

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  const includedTopics = allTopics.filter(t => selectedTopicIds.has(t.id));
  const excludedTopics = allTopics.filter(t => !selectedTopicIds.has(t.id));

  return (
    <main className="p-6 lg:p-10">
      <Toaster richColors />
      <div className="relative text-center mb-8">
        <Link href="/roadmap" className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center text-sm text-gray-500 hover:text-gray-800">
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Roadmap
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Customize Your Roadmap</h1>
          <p className="text-gray-500 mt-2">We've crafted the perfect learning path to help you achieve your goals. This is your blueprint to mastering Python.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Included Topics */}
        <div>
          <h2 className="text-xl font-semibold border-b pb-2 mb-4">My Roadmap ({includedTopics.length} topics)</h2>
          <div className="space-y-3">
            {includedTopics.map(topic => (
              <div key={topic.id} className="flex items-center space-x-2 p-2 rounded-md bg-green-50 border border-green-200">
                <Checkbox id={topic.id} checked onCheckedChange={() => handleToggleTopic(topic.id)} />
                <label htmlFor={topic.id} className="text-sm font-medium leading-none cursor-pointer">{topic.title}</label>
              </div>
            ))}
          </div>
        </div>

        {/* Excluded Topics */}
        <div>
          <h2 className="text-xl font-semibold border-b pb-2 mb-4">Available Topics ({excludedTopics.length} topics)</h2>
          <p className="text-xs text-gray-500 mb-4">Not part of your current goal, but you can add any topic you're interested in.</p>
          <div className="space-y-3">
            {excludedTopics.map(topic => (
              <div key={topic.id} className="flex items-center space-x-2 p-2 rounded-md">
                <Checkbox id={topic.id} onCheckedChange={() => handleToggleTopic(topic.id)} />
                <label htmlFor={topic.id} className="text-sm font-medium leading-none cursor-pointer text-gray-600">{topic.title}</label>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mt-10 flex justify-center gap-4">
        <Button variant="outline" onClick={handleReset} disabled={isSaving}>Reset to Default</Button>
        <Button onClick={handleDone} disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Done, Start Learning!
        </Button>
      </div>
    </main>
  );
}