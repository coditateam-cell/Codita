// src/app/(dashboard)/progress/page.tsx

import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ProgressClientPage from "@/components/dashboard/ProgressClientPage";

export const dynamic = 'force-dynamic';

export default async function ProgressOverviewPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  // 1. Fetch total number of topics in the user's roadmap
  const { count: totalTopics, error: totalError } = await supabase
    .from('user_roadmap_topics')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  // 2. Fetch completed topics
  const { count: completedTopics, error: completedError } = await supabase
    .from('user_topic_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .not('level', 'is', null); // Counting topics where a level is set (e.g., 'completed')

  if (totalError || completedError) {
    console.error("Error fetching progress data:", totalError || completedError);
    return <p className="p-4 text-red-500">Could not load your progress.</p>;
  }
  
  // Prepare data for the pie chart
  const progressData = [
    { name: 'Completed', value: completedTopics ?? 0 },
    { name: 'Remaining', value: (totalTopics ?? 0) - (completedTopics ?? 0) },
  ];

  // Placeholder data for the line chart (Time Spent)
  const timeSpentData = [
    { name: 'Mon', hours: 1 },
    { name: 'Tue', hours: 2 },
    { name: 'Wed', hours: 1.5 },
    { name: 'Thu', hours: 2.5 },
    { name: 'Fri', hours: 1 },
    { name: 'Sat', hours: 3 },
    { name: 'Sun', hours: 0.5 },
  ];

  // Placeholder data for other stats
  const stats = {
    questionsAttempted: 120,
    averageScore: 85,
    currentLevel: 'Intermediate',
  };

  return (
    <ProgressClientPage
      progressData={progressData}
      timeSpentData={timeSpentData}
      stats={stats}
      totalTopics={totalTopics ?? 0}
      completedTopics={completedTopics ?? 0}
    />
  );
}