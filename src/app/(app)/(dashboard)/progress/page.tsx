// src/app/(app)/(dashboard)/progress/page.tsx (Fully Upgraded for Phase 2)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ProgressClientPage from "@/components/dashboard/ProgressClientPage";

export const dynamic = 'force-dynamic';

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

  // --- START OF PHASE 2 REFACTOR ---

  // 1. Get the user's profile and active course ID
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('knowledge_level, active_course_id')
    .eq('id', user.id)
    .single();

  if (profileError || !profileData?.active_course_id) {
    console.error("Error fetching profile or no active course:", profileError);
    if (!profileData?.active_course_id) redirect('/courses');
    return <p className="p-4 text-red-500">Could not load your profile.</p>;
  }

  // 2. Get the Title of the Active Course
  const { data: courseData } = await supabase
    .from('career_paths')
    .select('title')
    .eq('id', profileData.active_course_id)
    .single();

  const activeCourseTitle = courseData?.title || "Your Progress";

  // 3. Get the list of ALL Topic IDs for the Active Course. This is our "key".
  const { data: roadmapTopics, error: roadmapError } = await supabase
    .from('user_roadmap_topics')
    .select('topic_id')
    .eq('user_id', user.id);

  if (roadmapError) {
    console.error("Error fetching roadmap topics:", roadmapError);
    return <p className="p-4 text-red-500">Could not load your roadmap.</p>;
  }

  const activeTopicIds = roadmapTopics.map(item => item.topic_id).filter(Boolean) as string[];

  // 4. Now, all queries are filtered using activeTopicIds
  
  // Total topics is simply the count of topics in the active roadmap
  const totalTopicsCount = activeTopicIds.length;

  const [
    completedTopicsResult,
    questionsAttemptedResult,
    avgScoreResult, // <-- We are now calling the NEW course-scoped function
    activityScoreResult // <-- We call the original, as it's "good enough"
  ] = await Promise.all([
    // Completed Topics: Count from user_topic_progress *ONLY* for topics in this course
    supabase
      .from('user_topic_progress')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .in('topic_id', activeTopicIds) // <-- The Fix
      .not('level', 'is', null),
    
    // Question Attempts: Call our NEW function from the last step
    supabase.rpc('get_course_question_attempts_count', { 
      p_user_id: user.id, 
      p_topic_ids_array: activeTopicIds 
    }),

    // Average Score: Call our NEW function from this step
    supabase.rpc('get_course_average_test_score', {
        p_user_id: user.id,
        p_topic_ids_array: activeTopicIds
    }),

    // Daily Score: Call the ORIGINAL function. 
    // It's already mostly course-specific and we can't fix the global XP
    // issue without changing your database schema.
    supabase.rpc('get_daily_activity_score_percent', { 
      p_user_id: user.id, 
      p_week_offset: weekOffset 
    }),
  ]);

  const { count: completedTopics, error: completedError } = completedTopicsResult;
  const { data: questionsAttempted, error: attemptsError } = questionsAttemptedResult;
  const { data: averageScore, error: avgScoreError } = avgScoreResult;
  const { data: activityScoreData, error: activityError } = activityScoreResult;

  if (completedError || attemptsError || avgScoreError || activityError) {
    console.error("Error fetching progress data:", { completedError, attemptsError, avgScoreError, activityError });
    return <p className="p-4 text-red-500">Could not load your progress stats.</p>;
  }
  
  const completedTopicsCount = completedTopics ?? 0;

  const progressData = [
    { name: 'Completed', value: completedTopicsCount },
    { name: 'Remaining', value: totalTopicsCount - completedTopicsCount },
  ];
  
  const dailyScoreData = (activityScoreData as DailyScorePercent[] || []);

  const currentLevel = calculateCurrentLevel(profileData?.knowledge_level, completedTopicsCount, totalTopicsCount);

  const stats = {
    questionsAttempted: questionsAttempted ?? 0,
    averageScore: Math.round(averageScore ?? 0),
    currentLevel: currentLevel,
  };

  return (
    <ProgressClientPage
      activeCourseTitle={activeCourseTitle} // <-- NEW PROP
      progressData={progressData}
      dailyScoreData={dailyScoreData} // <-- Now populated
      stats={stats}
      totalTopics={totalTopicsCount}
      completedTopics={completedTopicsCount}
      weekOffset={weekOffset}
    />
  );
}