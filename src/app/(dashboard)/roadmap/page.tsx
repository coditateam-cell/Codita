// app/(dashboard)/roadmap/page.tsx (Corrected)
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

  const { data: userRoadmap, error } = await supabase
    .from('user_roadmap_topics')
    .select(`
      topics (
        id,
        title,
        description,
        category
      )
    `)
    .eq('user_id', user.id)
    .order('sequence', { ascending: true });

  if (error) {
    console.error('Error fetching roadmap:', error);
    return <p className="text-center text-red-500">Could not load your roadmap.</p>;
  }

  const groupedRoadmap = userRoadmap?.reduce((acc, item) => {
    // --- THIS IS THE FIX ---
    // We check that item.topics is a non-empty array and then access the first element.
    const topic = item.topics && Array.isArray(item.topics) ? item.topics[0] : null;

    if (topic) {
      const category = topic.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(topic);
    }
    return acc;
  }, {} as Record<string, any[]>);

  const mainTopics = groupedRoadmap ? Object.keys(groupedRoadmap) : [];

  return (
    <main className="p-6 lg:p-10">
      <div className="relative mb-8 text-center">
        <h1 className="text-4xl font-bold">Your Personalized Roadmap</h1>
        <p className="text-gray-600 mt-2">This is your custom learning path. Let's get started!</p>
        <div className="absolute top-0 right-0">
          <Link href="/customize-roadmap">
            <Button variant="outline">Modify Roadmap</Button>
          </Link>
        </div>
      </div>
      
      {mainTopics.length === 0 ? (
        <p className="text-center">You don't have a roadmap yet. Go through the onboarding process to create one!</p>
      ) : (
        <div className="max-w-3xl mx-auto">
          <ul className="space-y-4">
            {mainTopics.map((category, index) => (
              <li key={category} className="p-6 border rounded-lg bg-white shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-xl">
                    {index + 1}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{category}</h2>
                    <p className="text-gray-600">Contains {groupedRoadmap[category].length} sub-topics</p>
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