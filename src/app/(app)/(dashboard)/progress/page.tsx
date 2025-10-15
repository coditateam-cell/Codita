// src/app/(dashboard)/progress/page.tsx (Defensive Fix)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ProgressClientPage from "@/components/dashboard/ProgressClientPage";
import { format, startOfWeek, subWeeks } from 'date-fns';

export const dynamic = 'force-dynamic';

type WeeklyActivity = {
  week_start: string;
  total_hours: number;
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
    weeklyActivityResult,
    avgScoreResult
  ] = await Promise.all([
    supabase.from('profiles').select('knowledge_level').eq('id', user.id).single(),
    supabase.from('user_roadmap_topics').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('user_topic_progress').select('*', { count: 'exact', head: true }).eq('user_id', user.id).not('level', 'is', null),
    supabase.from('user_question_attempts').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.rpc('get_weekly_activity', { p_user_id: user.id, p_week_offset: weekOffset }),
    supabase.rpc('get_average_test_score', { p_user_id: user.id })
  ]);

  // ... (error handling remains the same)
  const { data: profileData, error: profileError } = profileResult;
  const { count: totalTopics, error: totalError } = totalTopicsResult;
  const { count: completedTopics, error: completedError } = completedTopicsResult;
  const { count: questionsAttempted, error: attemptsError } = questionsAttemptedResult;
  const { data: weeklyActivityData, error: activityError } = weeklyActivityResult;
  const { data: averageScore, error: avgScoreError } = avgScoreResult;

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

  const now = subWeeks(new Date(), weekOffset * 4);
  const weeklyDataMap = new Map((weeklyActivityData as WeeklyActivity[] || []).map(w => [w.week_start, w.total_hours]));
  
  const timeSpentData = Array.from({ length: 4 }).map((_, i) => {
      const weekStartDate = startOfWeek(subWeeks(now, 3 - i), { weekStartsOn: 1 });
      const weekStartString = format(weekStartDate, 'yyyy-MM-dd');
      const hours = Number(weeklyDataMap.get(weekStartString) || 0);
      
      return {
          name: format(weekStartDate, "MMM d"),
          // --- THIS IS THE FIX ---
          // Ensure hours are never negative before passing to the chart
          hours: Math.max(0, parseFloat(hours.toFixed(2))),
          // --- END OF FIX ---
      };
  });
  
  const currentLevel = calculateCurrentLevel(profileData?.knowledge_level, completedTopicsCount, totalTopicsCount);

  const stats = {
    questionsAttempted: questionsAttempted ?? 0,
    averageScore: Math.round(averageScore ?? 0),
    currentLevel: currentLevel,
  };

  return (
    <ProgressClientPage
      progressData={progressData}
      timeSpentData={timeSpentData}
      stats={stats}
      totalTopics={totalTopicsCount}
      completedTopics={completedTopicsCount}
      weekOffset={weekOffset}
    />
  );
}