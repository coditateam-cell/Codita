// src/app/(app)/(dashboard)/progress/page.tsx (Updated for Score %)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ProgressClientPage from "@/components/dashboard/ProgressClientPage";

export const dynamic = 'force-dynamic';

// Define the new data type for activity score percentage
type DailyScorePercent = {
  name: string;
  score: number; // Represents percentage (0-100)
};

// calculateCurrentLevel function remains the same...
const calculateCurrentLevel = (knowledgeLevel: number | null, completedTopics: number, totalTopics: number): string => {
    if (totalTopics === 0) return 'Beginner';
    const progressPercentage = (completedTopics / totalTopics) * 100;
    if (progressPercentage >= 95) return 'Expert';
    if (progressPercentage > 70) return 'Advanced';
    if (progressPercentage > 30) return 'Intermediate';
    if (knowledgeLevel && knowledgeLevel <= 3) return 'Beginner';
    return 'Intermediate';
};


export default async function ProgressOverviewPage({ searchParams }: { searchParams: { weekOffset?: string }}) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const weekOffset = parseInt(searchParams.weekOffset || '0', 10);

  // Fetch all data, calling the NEW score percentage function
  const [
    profileResult,
    totalTopicsResult,
    completedTopicsResult,
    questionsAttemptedResult,
    activityScoreResult, // Result from the new function
    avgScoreResult
  ] = await Promise.all([
    supabase.from('profiles').select('knowledge_level').eq('id', user.id).single(),
    supabase.from('user_roadmap_topics').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('user_topic_progress').select('*', { count: 'exact', head: true }).eq('user_id', user.id).not('level', 'is', null),
    supabase.from('user_question_attempts').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    // Call the new SQL function get_daily_activity_score_percent
    supabase.rpc('get_daily_activity_score_percent', { p_user_id: user.id, p_week_offset: weekOffset }),
    supabase.rpc('get_average_test_score', { p_user_id: user.id })
  ]);

  // Error handling remains the same
  const { data: profileData, error: profileError } = profileResult;
  const { count: totalTopics, error: totalError } = totalTopicsResult;
  const { count: completedTopics, error: completedError } = completedTopicsResult;
  const { count: questionsAttempted, error: attemptsError } = questionsAttemptedResult;
  const { data: activityScoreData, error: activityError } = activityScoreResult;
  const { data: averageScore, error: avgScoreError } = avgScoreResult;

  if (profileError || totalError || completedError || attemptsError || activityError || avgScoreError) {
    console.error("Error fetching progress data:", { profileError, totalError, completedError, attemptsError, activityError, avgScoreError });
    return <p className="p-4 text-red-500">Could not load your progress.</p>;
  }

  // Process data (remains mostly the same)
  const totalTopicsCount = totalTopics ?? 0;
  const completedTopicsCount = completedTopics ?? 0;

  const progressData = [
    { name: 'Completed', value: completedTopicsCount },
    { name: 'Remaining', value: totalTopicsCount - completedTopicsCount },
  ];

  // Cast the data from the new function
  const dailyScoreData = (activityScoreData as DailyScorePercent[] || []);

  const currentLevel = calculateCurrentLevel(profileData?.knowledge_level, completedTopicsCount, totalTopicsCount);

  const stats = {
    questionsAttempted: questionsAttempted ?? 0,
    averageScore: Math.round(averageScore ?? 0),
    currentLevel: currentLevel,
  };

  // Pass the new score data to the client component
  return (
    <ProgressClientPage
      progressData={progressData}
      dailyScoreData={dailyScoreData} // <-- CORRECT NAME
      stats={stats}
      totalTopics={totalTopicsCount}
      completedTopics={completedTopicsCount}
      weekOffset={weekOffset}
    />
  );
}