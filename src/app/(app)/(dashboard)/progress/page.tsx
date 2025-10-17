// src/app/(app)/(dashboard)/progress/page.tsx (Fixed)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ProgressClientPage from "@/components/dashboard/ProgressClientPage";

export const dynamic = 'force-dynamic';

// 1. Define our new data type
type DailyActivity = {
  name: string;
  hours: number;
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

  const [
    profileResult,
    totalTopicsResult,
    completedTopicsResult,
    questionsAttemptedResult,
    dailyActivityResult, // 2. Changed variable name
    avgScoreResult
  ] = await Promise.all([
    supabase.from('profiles').select('knowledge_level').eq('id', user.id).single(),
    supabase.from('user_roadmap_topics').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('user_topic_progress').select('*', { count: 'exact', head: true }).eq('user_id', user.id).not('level', 'is', null),
    supabase.from('user_question_attempts').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    // 3. Call the new SQL function
    supabase.rpc('get_daily_activity_for_week', { p_user_id: user.id, p_week_offset: weekOffset }),
    supabase.rpc('get_average_test_score', { p_user_id: user.id })
  ]);

  // 4. Update error handling
  const { data: profileData, error: profileError } = profileResult;
  const { count: totalTopics, error: totalError } = totalTopicsResult;
  const { count: completedTopics, error: completedError } = completedTopicsResult;
  const { count: questionsAttempted, error: attemptsError } = questionsAttemptedResult;
  const { data: dailyActivityData, error: activityError } = dailyActivityResult; // Renamed
  const { data: averageScore, error: avgScoreError } = avgScoreResult;

  // THIS IS THE LINE THAT CAUSED THE ERROR, IT WILL NOW BE FIXED
  if (profileError || totalError || completedError || attemptsError || activityError || avgScoreError) {
    console.error({ profileError, totalError, completedError, attemptsError, activityError, avgScoreError });
    return <p className="p-4 text-red-500">Could not load your progress.</p>;
  }
  
  const totalTopicsCount = totalTopics ?? 0;
  const completedTopicsCount = completedTopics ?? 0;

  const progressData = [
    { name: 'Completed', value: completedTopicsCount },
    { name: 'Remaining', value: totalTopicsCount - completedTopicsCount },
  ];

  // 5. This logic is now much simpler. The SQL function does all the work.
  const timeSpentData = (dailyActivityData as DailyActivity[] || []).map(day => ({
    ...day,
    hours: Math.max(0, parseFloat(Number(day.hours).toFixed(2))) // Ensure no negative hours
  }));
  
  const currentLevel = calculateCurrentLevel(profileData?.knowledge_level, completedTopicsCount, totalTopicsCount);

  const stats = {
    questionsAttempted: questionsAttempted ?? 0,
    averageScore: Math.round(averageScore ?? 0),
    currentLevel: currentLevel,
  };

  return (
    <ProgressClientPage
      progressData={progressData}
      timeSpentData={timeSpentData} // Pass the new 7-day array
      stats={stats}
      totalTopics={totalTopicsCount}
      completedTopics={completedTopicsCount}
      weekOffset={weekOffset}
    />
  );
}