// src/app/(onboarding)/view-roadmap/page.tsx (Add BG Image)
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRight } from 'lucide-react';
import { Toaster } from 'sonner';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'; // Import Card components

type Topic = { id: string; title: string; category: string; order_number: number; };
 // Define the actual shape returned by the Supabase query
// Define the actual shape returned by the Supabase query more accurately
type UserRoadmapQueryResult = {
  topics: Topic | null;
};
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

      console.log('[View Roadmap Page] Raw userRoadmap:', JSON.stringify(userRoadmap, null, 2));

      // Ensure userRoadmap is treated as the correct array type before reducing
   // FIX: Adjust reduce logic to handle topics being an array
      const groups = (userRoadmap as unknown as UserRoadmapQueryResult[] | null)?.reduce((acc, item: UserRoadmapQueryResult) => {
        // Check if topics array exists and has at least one item
        const topic = item.topics; // Get the first topic from the array
         if (topic) {
          const category = topic.category;
          if (!acc[category]) {
            acc[category] = { topics: [], order_number: topic.order_number };
          }
          acc[category].topics.push(topic);
        }
         return acc;
      }, {} as GroupedRoadmap);

      if (groups) {
     setGroupedRoadmap(groups);
      } else {
        setGroupedRoadmap(null); // Or {} if appropriate
      }
      // FIX: Set loading false after processing
      setIsLoading(false);
    }
    fetchData();
  }, [router]);

  const mainTopics = groupedRoadmap
    ? Object.keys(groupedRoadmap).sort((a, b) => groupedRoadmap[a].order_number - groupedRoadmap[b].order_number)
    : [];

  if (isLoading) {
    // Return only the loader, layout handles background
    return <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />;
  }

  return (
      // Add a relative container to position the background within
      // Use 'isolate' to create a stacking context
      <div className="relative isolate w-full max-w-3xl"> {/* Adjusted max-width */}
            <Toaster richColors />

             {/* --- ADD BACKGROUND IMAGE CONTAINER (Behind Content) --- */}
            <div
                className="fixed inset-0 z-[-1] bg-[url('/onboarding.jpg')] bg-cover bg-center dark:opacity-20 "
            />
            {/* --- END BACKGROUND IMAGE CONTAINER --- */}

            {/* Existing motion div is now inside the relative container */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }}>
                <Card className="shadow-xl bg-white/90 dark:bg-gray-900"> {/* Wrap content in Card */}
                    <CardHeader className="text-center pb-4">
                        <CardTitle className="text-3xl md:text-4xl font-bold">Here is Your Personalized Roadmap</CardTitle>
                        <CardDescription>This is the custom learning path we&apos;ve built just for you. Let&apos;s get started!</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4"> {/* Adjust padding */}
                        <ul className="space-y-4">
                        {mainTopics.map((category, index) => (
                            <li key={category} className="p-4 border rounded-lg bg-muted/30 shadow-sm"> {/* Use muted bg for list items */}
                            <div className="flex items-center gap-4">
                                <div className="flex-shrink-0 w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-lg">
                                {index + 1}
                                </div>
                                <div>
                                <h2 className="text-lg font-bold">{category}</h2>
                                <p className="text-sm text-muted-foreground">Contains {groupedRoadmap![category].topics.length} sub-topics</p>
                                </div>
                            </div>
                            </li>
                        ))}
                        </ul>

                        <div className="mt-8 text-center">
                            <p className="text-sm text-muted-foreground mb-4">
                                You can always customize this later from the &rsquo;Roadmap&rsquo; tab in your dashboard.
                            </p>
                            <Button asChild size="lg">
                                <Link href="/set-schedule">
                                    Continue to Set Your Schedule <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
      </div>
  );
}