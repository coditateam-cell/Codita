// src/app/(app)/(dashboard)/roadmap/page.tsx (Corrected)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

export const dynamic = 'force-dynamic';

// Type for the topic object itself
type RoadmapTopic = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  order_number: number;
};

// This type now correctly reflects that Supabase might return `topics` as an array
type UserRoadmapQueryResultItem = {
  topics: RoadmapTopic[] | null; // The joined topic can be an array or null
};

export default async function RoadmapPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const { data: userRoadmapData, error } = await supabase
    .from('user_roadmap_topics')
    .select(`
      topics (
        id,
        title,
        description,
        category,
        order_number
      )
    `)
    .eq('user_id', user.id)
    .order('sequence', { ascending: true });

  if (error) {
    console.error('Error fetching roadmap:', error);
    return <p className="text-center text-red-500">Could not load your roadmap.</p>;
  }

  // Type assertion for the query result
  const userRoadmap = userRoadmapData as UserRoadmapQueryResultItem[] | null;

  // Group the topics by category
  const groupedRoadmap = userRoadmap?.reduce((acc, item) => {
    // Get the first topic from the array, as it's a one-to-one join
    const topic = item.topics?.[0];

    if (topic) {
      const category = topic.category;
      if (!acc[category]) {
        acc[category] = { topics: [], order_number: topic.order_number };
      }
      acc[category].topics.push(topic);
    }
    return acc;
  }, {} as Record<string, { topics: RoadmapTopic[], order_number: number }>);

  // Sort the main topics (categories) based on the stored order_number
  const mainTopics = groupedRoadmap
    ? Object.keys(groupedRoadmap).sort((a, b) => groupedRoadmap[a].order_number - groupedRoadmap[b].order_number)
    : [];

  return (
    <main className="p-6 lg:p-10">
      <div className="relative mb-8 text-center">
        <h1 className="text-4xl font-bold">Your Personalized Roadmap</h1>
        <p className="text-muted-foreground mt-2">This is your custom learning path. Let&apos;s get started!</p>
        <div className="absolute top-0 right-0">
          <Link href="/customize-roadmap">
            <Button variant="outline">Modify Roadmap</Button>
          </Link>
        </div>
      </div>

      {mainTopics.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500">You don&apos;t have a roadmap yet.</p>
          <Link href="/customize-roadmap">
             <Button className="mt-4">Create Your Roadmap</Button>
          </Link>
        </div>
      ) : (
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
      )}
    </main>
  );
}
