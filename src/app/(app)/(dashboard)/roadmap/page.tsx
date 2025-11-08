// src/app/(app)/(dashboard)/roadmap/page.tsx
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

export const dynamic = 'force-dynamic';

// --- 1. DEFINE THE NEW SHAPE OF OUR DATA ---
type Topic = {
  id: string;
  title: string;
  description: string | null;
};

type SkillModule = {
  id: string;
  name: string;
  topics: Topic[];
};

// This type helps us group the topics
type GroupedRoadmap = Record<string, SkillModule>;

export default async function RoadmapPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  // --- 2. UPDATE THE QUERY ---
  const { data: userRoadmapData, error } = await supabase
    .from('user_roadmap_topics')
    .select(`
      sequence,
      topics (
        id,
        title,
        description,
        skill_modules (id, name)
      )
    `)
    .eq('user_id', user.id)
    .order('sequence', { ascending: true });

  if (error) {
    console.error('Error fetching roadmap:', error);
    return <p className="text-center text-red-500">Could not load your roadmap.</p>;
  }

  // --- 3. GROUP BY SKILL MODULE ---
  const groupedRoadmap = userRoadmapData?.reduce((acc, item) => {
    const topic = (item as any).topics;
    const module = topic?.skill_modules;

    if (topic && module) {
      if (!acc[module.id]) {
        // We use the module name as the key for simplicity in sorting
        acc[module.id] = { id: module.id, name: module.name, topics: [] };
      }
      acc[module.id].topics.push({ 
        id: topic.id, 
        title: topic.title, 
        description: topic.description 
      });
    }
    return acc;
  }, {} as GroupedRoadmap);

  // We don't need to sort by order_number anymore, as the query already does
  const mainModules = groupedRoadmap ? Object.values(groupedRoadmap) : [];

  return (
    <main className="p-6 lg:p-10">
      <div className="relative mb-8 text-center">
        <h1 className="text-4xl font-bold">Your Personalized Roadmap</h1>
        <p className="text-muted-foreground mt-2">This is your custom learning path. Let's get started!</p>
        <div className="absolute top-0 right-0">
          <Button variant="outline" asChild>
            <Link href="/courses">Change Course</Link>
          </Button>
        </div>
      </div>

      {mainModules.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500">You don&apos;t have a roadmap yet.</p>
          <Button className="mt-4" asChild>
            <Link href="/courses">Choose a Course</Link>
          </Button>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto">
          <ul className="space-y-4">
            {/* --- 4. UPDATE THE LOOP --- */}
            {mainModules.map((module, index) => (
              <li key={module.id} className="p-6 border rounded-lg bg-card shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-xl">
                    {index + 1}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{module.name}</h2>
                    <p className="text-muted-foreground">Contains {module.topics.length} sub-topics</p>
                  </div>
                </div>
                {/* Optional: You can add a sub-list of topics here if you want */}
                {/*
                <ul className="mt-4 pl-16 space-y-2">
                  {module.topics.map(topic => (
                    <li key={topic.id} className="text-muted-foreground">{topic.title}</li>
                  ))}
                </ul>
                */}
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}