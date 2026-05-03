// src/app/(app)/(dashboard)/daily-goal/page.tsx (Upgraded)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DailyGoalClientPage from "@/components/dashboard/DailyGoalClientPage";
import { Toaster } from "@/components/ui/sonner";

export const dynamic = 'force-dynamic';

type Topic = {
  id: string;
  title: string;
  status: string;
};

type Goal = {
  date: string;
  topics: Topic[];
  isCompleted: boolean;
};

export default async function DailyGoalPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }
  
  await supabase.rpc('update_daily_progress_and_streak', { p_user_id: user.id });

  // Fetch all necessary data in parallel
  const [
    { data: profileData, error: profileError },
    { data: roadmapData, error: roadmapError },
    { data: progressData, error: progressError }
  ] = await Promise.all([
    // --- UPDATE: Also select active_course_id ---
    supabase.from('profiles').select('current_streak, course_start_date, course_end_date, active_course_id').eq('id', user.id).single(),
    supabase.from('user_roadmap_topics').select('status, scheduled_for, topics(id, title)').eq('user_id', user.id).order('sequence'),
    supabase.from('daily_progress').select('log_date, completed').eq('user_id', user.id)
  ]);

  if (profileError || roadmapError || progressError) {
    console.error("Error fetching daily goal data:", profileError || roadmapError || progressError);
    return <p className="p-4 text-red-500">Could not load your daily goals.</p>;
  }

  // --- NEW: Fetch the active course title ---
  let activeCourseTitle = "Today's Goal"; // Default title
  if (profileData?.active_course_id) {
    const { data: pathData } = await supabase
      .from('career_paths')
      .select('title')
      .eq('id', profileData.active_course_id)
      .single();
    
    if (pathData) {
      activeCourseTitle = `Today's Goal: ${pathData.title}`;
    }
  }
  // --- END OF NEW FETCH ---

  // Your existing logic is perfect and 100% Phase 2 compliant
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const formatDate = (d: Date) => d.toISOString().split('T')[0];

  const getGoalForDate = (date: Date): Goal => {
    const dateString = formatDate(date);
    const topicsForDate = roadmapData
      ?.filter(item => item.scheduled_for === dateString && item.topics) // Added check for item.topics
      .map(item => {
          // Handle Supabase join possibly returning an array
          const topic = Array.isArray(item.topics) ? item.topics[0] : item.topics;
          return { id: topic.id, title: topic.title, status: item.status };
      }) || [];
    
    const dayProgress = progressData?.find(p => p.log_date === dateString);

    return {
        date: dateString,
        topics: topicsForDate,
        isCompleted: dayProgress?.completed ?? (topicsForDate.length > 0 && topicsForDate.every(t => t.status === 'completed'))
    };
  };
  
  const yesterdayGoal = getGoalForDate(yesterday);
  const todayGoal = getGoalForDate(today);
  const tomorrowGoal = getGoalForDate(tomorrow);

  const uncompletedYesterdayTopics = yesterdayGoal.topics.filter(t => t.status !== 'completed');
  if (uncompletedYesterdayTopics.length > 0) {
      todayGoal.topics = [...uncompletedYesterdayTopics, ...todayGoal.topics];
  }

  return (
    <>
      <Toaster richColors />
      <DailyGoalClientPage
        // --- NEW PROP ---
        activeCourseTitle={activeCourseTitle}
        // ---
        todaysGoal={todayGoal}
        yesterdaysGoal={yesterdayGoal}
        tomorrowsGoal={tomorrowGoal}
        streak={profileData?.current_streak ?? 0}
        schedule={{
            start: profileData?.course_start_date,
            end: profileData?.course_end_date
        }}
        dailyProgress={progressData || []}
      />
    </>
  );
}