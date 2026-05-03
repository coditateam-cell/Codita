// src/app/(app)/(dashboard)/roadmap/page.tsx (Production Ready)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

export const dynamic = 'force-dynamic';

// --- 1. DEFINE RIGOROUS TYPES ---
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

type GroupedRoadmap = Record<string, SkillModule>;

// Define the interface for the Supabase join result
interface RoadmapResponse {
  sequence: number;
  topics: {
    id: string;
    title: string;
    description: string | null;
    skill_modules: {
      id: string;
      name: string;
    } | null;
  } | null;
}

export default async function RoadmapPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  // 2. Fetch User Roadmap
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
  
  // 3. Fetch active course title
  const { data: profileData } = await supabase
    .from('profiles')
    .select('active_course_id')
    .eq('id', user.id)
    .single();

  let activeCourseTitle = "Your Personalized Roadmap";
  if (profileData?.active_course_id) {
    const { data: pathData } = await supabase
      .from('career_paths')
      .select('title')
      .eq('id', profileData.active_course_id)
      .single();
    
    if (pathData) {
      activeCourseTitle = pathData.title;
    }
  }

  // 4. GROUP BY SKILL MODULE
  // FIX: Cast to unknown then to our specific interface to avoid 'any'
  const roadmapItems = (userRoadmapData as unknown as RoadmapResponse[]) || [];

  const groupedRoadmap = roadmapItems.reduce((acc, item) => {
    const topic = item.topics;
    // FIX: Renamed variable from 'module' to 'skillModule' to avoid Next.js reserved keyword
    const skillModule = topic?.skill_modules;

    if (topic && skillModule) {
      if (!acc[skillModule.id]) {
        acc[skillModule.id] = { id: skillModule.id, name: skillModule.name, topics: [] };
      }
      acc[skillModule.id].topics.push({ 
        id: topic.id, 
        title: topic.title, 
        description: topic.description 
      });
    }
    return acc;
  }, {} as GroupedRoadmap);

  const mainModules = Object.values(groupedRoadmap);

  return (
    <main className="p-6 lg:p-10">
      <div className="relative mb-8 text-center">
        <h1 className="text-4xl font-bold">{activeCourseTitle}</h1>
        <p className="text-muted-foreground mt-2">This is your custom learning path. Let&apos;s get started!</p>
        
        <div className="absolute top-0 right-0">
          <Button variant="outline" asChild>
            <Link href="/customize-roadmap">Customize Roadmap</Link>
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
            {mainModules.map((skillModuleItem, index) => (
              <li key={skillModuleItem.id} className="p-6 border rounded-lg bg-card shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-xl">
                    {index + 1}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{skillModuleItem.name}</h2>
                    <p className="text-muted-foreground">Contains {skillModuleItem.topics.length} sub-topics</p>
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