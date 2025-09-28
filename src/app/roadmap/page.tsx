import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function RoadmapPage() {
  // Create a Supabase client for server-side operations
  const supabase = await createServer();

  // Get the current logged-in user
  const { data: { user } } = await supabase.auth.getUser();

  // If no user is logged in, redirect them to the login page
  if (!user) {
    return redirect('/login');
  }

  // Fetch the user's roadmap topics
  // This query joins 'user_roadmap_topics' with the 'topics' table
  // to get the title and description for each topic in the user's roadmap.
  const { data: roadmapTopics, error } = await supabase
    .from('user_roadmap_topics')
    .select(`
      sequence,
      status,
      topics (
        title,
        description
      )
    `)
    .eq('user_id', user.id)
    .order('sequence', { ascending: true });

  if (error) {
    console.error('Error fetching roadmap:', error);
    return <p className="text-center text-red-500">Could not load your roadmap.</p>;
  }
  
  if (!roadmapTopics || roadmapTopics.length === 0) {
    return <p className="text-center">You don't have a roadmap yet. Go through the onboarding process to create one!</p>;
  }

  return (
    <main className="container mx-auto py-10">
      <h1 className="text-4xl font-bold text-center mb-2">Your Personalized Roadmap</h1>
      <p className="text-center text-gray-600 mb-8">This is your custom learning path. Let's get started!</p>
      
      <div className="max-w-3xl mx-auto">
        <ul className="space-y-4">
          {roadmapTopics.map((item: any) => (
            <li key={item.sequence} className="p-6 border rounded-lg bg-white shadow-sm">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-xl">
                  {item.sequence}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{item.topics.title}</h2>
                  <p className="text-gray-600">{item.topics.description}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}