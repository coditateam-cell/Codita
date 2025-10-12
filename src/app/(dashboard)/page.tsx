// src/app/(dashboard)/page.tsx (Updated)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClientPage from "@/components/dashboard/DashboardClientPage";
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import CompleteProfileForm from "@/components/onboarding/CompleteProfileForm"; // Import the new form
import { Toaster } from "sonner";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = await createServer();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, username, knowledge_level') // Add username to the select query
    .eq('id', user.id)
    .single();

  // --- THIS IS THE NEW LOGIC ---
  // Step 1: Check if the profile is complete (username exists)
  if (!profile?.username) {
    return (
        <>
            <Toaster richColors />
            <CompleteProfileForm />
        </>
    );
  }
  // --- END OF NEW LOGIC ---

  // Step 2: Check if onboarding is complete (knowledge_level exists)
  if (!profile?.knowledge_level) {
    return (
      <>
        <Toaster richColors />
        <OnboardingWizard user={user} />
      </>
    );
  }
  
  // Step 3: Show the dashboard
  const { data: roadmapData, error: roadmapError } = await supabase
    .from('user_roadmap_topics')
    .select('sequence, status, topics(id, title)')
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
  
  const totalTopics = roadmapData?.length ?? 0;
  const completedTopics = completedTopicsCount ?? 0;
  
  const firstUncompleted = roadmapData?.find(item => item.status !== 'completed');
  const lastCompletedSequence = completedTopics;

  const getTopic = (item: any) => {
    if (!item || !item.topics) return null;
    return Array.isArray(item.topics) ? item.topics[0] : item.topics;
  }

  const todaysGoal = getTopic(firstUncompleted);
  const nextTopic = getTopic(roadmapData?.find(item => item.sequence === lastCompletedSequence + 2));
  const lastVisitedTopic = getTopic(roadmapData?.find(item => item.sequence === lastCompletedSequence));

  return (
    <DashboardClientPage
      userName={profile.full_name || profile.username}
      topicsCompleted={completedTopics}
      totalTopics={totalTopics}
      todaysGoal={todaysGoal}
      nextTopic={nextTopic}
      lastVisitedTopicId={lastVisitedTopic?.id}
    />
  );
}