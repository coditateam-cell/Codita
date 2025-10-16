// src/app/(dashboard)/roadmap/page.tsx (Updated and Corrected)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

export const dynamic = 'force-dynamic';

export default async function RoadmapPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  // Fetch topics from the user's roadmap, including category and order_number
  const { data: userRoadmap, error } = await supabase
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

  // Group the topics by category
  const groupedRoadmap = userRoadmap?.reduce((acc, item) => {
    // Supabase joins return the related table as an object if it's a to-one relationship,
    // which it is in this case. So we can access it directly.
    const topic = item.topics as any; 
    
    if (topic) {
      const category = topic.category;
      if (!acc[category]) {
        // Initialize the group and store the order_number of the first topic in that group
        acc[category] = { topics: [], order_number: topic.order_number };
      }
      acc[category].topics.push(topic);
    }
    return acc;
  }, {} as Record<string, { topics: any[], order_number: number }>);

  // Sort the main topics (categories) based on the stored order_number
  const mainTopics = groupedRoadmap 
    ? Object.keys(groupedRoadmap).sort((a, b) => groupedRoadmap[a].order_number - groupedRoadmap[b].order_number) 
    : [];

  return (
    <main className="p-6 lg:p-10">
      <div className="relative mb-8 text-center">
        <h1 className="text-4xl font-bold">Your Personalized Roadmap</h1>
        {/* FIX: Use text-muted-foreground for theme awareness */}
        <p className="text-muted-foreground mt-2">This is your custom learning path. Let's get started!</p>
        <div className="absolute top-0 right-0">
          <Link href="/customize-roadmap">
            <Button variant="outline">Modify Roadmap</Button>
          </Link>
        </div>
      </div>
      
      {mainTopics.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500">You don't have a roadmap yet.</p>
          <Link href="/customize-roadmap">
             <Button className="mt-4">Create Your Roadmap</Button>
          </Link>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto">
          <ul className="space-y-4">
            {mainTopics.map((category, index) => (
              <li key={category} className="p-6 border rounded-lg bg-card shadow-sm"> {/* FIX: Use bg-card */}
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-xl">
                    {index + 1}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{category}</h2>
                    {/* FIX: Use text-muted-foreground */}
                    <p className="text-muted-foreground">Contains {groupedRoadmap[category].topics.length} sub-topics</p>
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