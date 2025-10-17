// src/app/(dashboard)/page.tsx (Corrected & Final)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClientPage from "@/components/dashboard/DashboardClientPage";
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import CompleteProfileForm from "@/components/onboarding/CompleteProfileForm";
import { Toaster } from "sonner";

export const dynamic = 'force-dynamic';

// Type definitions remain the same
type Topic = { id: string; title: string; status: string; };
type RoadmapItem = { sequence: number; status: string; scheduled_for: string; topics: { id: string; title: string; } | null; };

export default async function DashboardPage() {
  const supabase = await createServer();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return redirect('/login');
  }
  
  await supabase.rpc('update_daily_progress_and_streak', { p_user_id: user.id });

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('full_name, username, knowledge_level, current_streak')
    .eq('id', user.id)
    .single();

  if (profileError) {
    console.error("Error fetching profile:", profileError);
    return <p>Error loading your profile.</p>;
  }

  if (!profile?.username) {
    redirect('/complete-profile');
  }
  if (!profile?.knowledge_level) {
    redirect('/onboarding');
  }
  
  const { data: rawRoadmapData, error: roadmapError } = await supabase
    .from('user_roadmap_topics')
    .select('sequence, status, scheduled_for, topics(id, title)')
    .eq('user_id', user.id)
    .order('sequence', { ascending: true });

  const { count: completedTopicsCount, error: completedError } = await supabase
    .from('user_topic_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .not('level', 'is', null);

  if (roadmapError || completedError) {
    console.error("Error fetching dashboard data:", roadmapError || completedError);
    return <p>Error loading dashboard.</p>
  }

  // --- THIS IS THE FIX ---
  // Safely process the raw data from Supabase to match our expected types.
  const roadmap: RoadmapItem[] = (rawRoadmapData || []).map(item => {
    const topicData = item.topics;
    // Handle cases where Supabase returns an object OR an array for the join
    const topic = Array.isArray(topicData) ? topicData[0] : topicData;
    return {
      ...item,
      topics: topic || null, // Ensure it's either a Topic object or null
    };
  });
  // --- END OF FIX ---

  const totalTopics = roadmap.length;
  const completedTopics = completedTopicsCount ?? 0;

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayString = yesterday.toISOString().split('T')[0];

  const todaysTopics = roadmap
      .filter(item => item.scheduled_for === today && item.topics)
      .map(item => ({ ...item.topics!, status: item.status })) as Topic[];

  const unfinishedYesterdayTopics = roadmap
      .filter(item => item.scheduled_for === yesterdayString && item.status !== 'completed' && item.topics)
      .map(item => ({ ...item.topics!, status: item.status })) as Topic[];
      
  const todaysGoalTopics = [...unfinishedYesterdayTopics, ...todaysTopics];

  const firstUncompleted = roadmap.find(item => item.status !== 'completed');
  
  // --- THIS IS THE FIX ---
  // Find the next full roadmap item
  const nextRoadmapItem = roadmap.find(item => item.sequence === (firstUncompleted?.sequence || 0) + 1);

  // Build the nextTopic object to match the 'Topic' type
  const nextTopic: Topic | null = nextRoadmapItem && nextRoadmapItem.topics
    ? {
        id: nextRoadmapItem.topics.id,
        title: nextRoadmapItem.topics.title,
        status: nextRoadmapItem.status
      }
    : null;
  // --- END OF FIX ---
    
  const lastVisitedTopicId = firstUncompleted?.topics?.id;

  return (
    <DashboardClientPage
      userName={profile.full_name || profile.username}
      topicsCompleted={completedTopics}
      totalTopics={totalTopics}
      todaysGoal={todaysGoalTopics}
      streak={profile.current_streak ?? 0}
      nextTopic={nextTopic}
      lastVisitedTopicId={lastVisitedTopicId}
      
    />
  );
}