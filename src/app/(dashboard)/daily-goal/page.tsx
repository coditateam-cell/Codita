// src/app/(dashboard)/daily-goal/page.tsx (Corrected)

import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DailyGoalClientPage from "@/components/dashboard/DailyGoalClientPage";
import { Toaster } from "@/components/ui/sonner";

export const dynamic = 'force-dynamic';

// Define the Goal type here to be used within this server component
type Goal = {
  id: string;
  title: string;
  status: string;
} | null;


export default async function DailyGoalPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const { data: roadmapData, error: roadmapError } = await supabase
    .from('user_roadmap_topics')
    .select('sequence, status, topics(id, title)')
    .eq('user_id', user.id)
    .order('sequence', { ascending: true });

  if (roadmapError) {
    console.error("Error fetching roadmap data:", roadmapError);
    return <p className="p-4 text-red-500">Could not load daily goals.</p>;
  }

  // Placeholder logic for determining the current day's sequence.
  // We'll need to replace this with a real calculation based on user's start date or progress.
  const todaySequence = 1;

  // --- THIS IS THE CORRECTED FUNCTION ---
  const findTopicBySequence = (seq: number): Goal => {
    const item = roadmapData?.find(t => t.sequence === seq);
    if (!item) return null;

    const topicData = item.topics;

    // Handle cases where `topics` might be null, an object, or an array from the join
    if (!topicData) return null;
    const topic = Array.isArray(topicData) ? topicData[0] : topicData;
    if (!topic) return null;
    
    return {
      id: topic.id,
      title: topic.title,
      status: item.status,
    };
  };
  // --- END OF CORRECTION ---

  const todaysGoal = findTopicBySequence(todaySequence);
  const yesterdaysGoal = findTopicBySequence(todaySequence - 1);
  const tomorrowsGoal = findTopicBySequence(todaySequence + 1);
  
  // Placeholder for streak logic
  const streak = 0; 

  return (
    <>
      <Toaster richColors />
      <DailyGoalClientPage
        todaysGoal={todaysGoal}
        yesterdaysGoal={yesterdaysGoal}
        tomorrowsGoal={tomorrowsGoal}
        streak={streak}
        roadmapData={roadmapData || []}
      />
    </>
  );
}