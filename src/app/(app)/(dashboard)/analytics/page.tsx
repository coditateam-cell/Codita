// src/app/(app)/(dashboard)/analytics/page.tsx (Fully Upgraded for Phase 2)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AnalyticsClientPage from "@/components/dashboard/AnalyticsClientPage";

export const dynamic = 'force-dynamic';

// Define the shape of the data we expect from our new Supabase functions.
type TopicPerformance = {
  name: string;
  score: number;
};

type PerformanceMetrics = {
  avg_time_per_question: string;
  coding_accuracy: number;
  theory_accuracy: number;
};

type ScoreTrend = {
  week: string;
  score: number;
};

export default async function AnalyticsPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  // --- START OF PHASE 2 REFACTOR ---

  // 1. Get the user's active course ID
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('active_course_id')
    .eq('id', user.id)
    .single();

  if (profileError || !profileData?.active_course_id) {
    console.error("Error fetching profile or no active course:", profileError);
    if (!profileData?.active_course_id) redirect('/courses');
    return <p className="p-4 text-red-500">Could not load your analytics.</p>;
  }
  
  // 2. Get the Title of the Active Course
  const { data: courseData } = await supabase
    .from('career_paths')
    .select('title')
    .eq('id', profileData.active_course_id)
    .single();

  const activeCourseTitle = courseData?.title || "Personalized Analytics";

  // 3. Get the list of ALL Topic IDs for the Active Course.
  const { data: roadmapTopics, error: roadmapError } = await supabase
    .from('user_roadmap_topics')
    .select('topic_id')
    .eq('user_id', user.id);

  if (roadmapError) {
    console.error("Error fetching roadmap topics:", roadmapError);
    return <p className="p-4 text-red-500">Could not load your roadmap.</p>;
  }

  const activeTopicIds = roadmapTopics.map(item => item.topic_id).filter(Boolean) as string[];

  // 4. Call the NEW course-scoped functions in parallel
  const [
    { data: topicPerformanceData, error: topicError },
    { data: performanceMetricsData, error: metricsError },
    { data: scoreTrendData, error: trendError }
  ] = await Promise.all([
    supabase.rpc('get_course_topic_performance', { p_user_id: user.id, p_topic_ids_array: activeTopicIds }),
    supabase.rpc('get_course_performance_metrics', { p_user_id: user.id, p_topic_ids_array: activeTopicIds }).single(),
    supabase.rpc('get_course_score_trend', { p_user_id: user.id, p_topic_ids_array: activeTopicIds })
  ]);
  // --- END OF PHASE 2 REFACTOR ---

  if (topicError || metricsError || trendError) {
    console.error({ topicError, metricsError, trendError });
    return <p className="p-4 text-red-500">Could not load your analytics.</p>;
  }

  // Process the data (this logic is the same as your old page)
  const topicPerformance: TopicPerformance[] = topicPerformanceData || [];

  let performanceMetrics: PerformanceMetrics = {
    avg_time_per_question: '00:00',
    coding_accuracy: 0,
    theory_accuracy: 0,
  };

  if (
    performanceMetricsData &&
    typeof performanceMetricsData === 'object' &&
    'avg_time_per_question' in performanceMetricsData &&
    'coding_accuracy' in performanceMetricsData &&
    'theory_accuracy' in performanceMetricsData
  ) {
    performanceMetrics = performanceMetricsData as PerformanceMetrics;
  }

  const scoreTrend: ScoreTrend[] = scoreTrendData || [];

  return (
    <AnalyticsClientPage
      activeCourseTitle={activeCourseTitle} // <-- NEW PROP
      topicPerformance={topicPerformance.map(item => ({...item, score: Math.round(item.score)}))}
      performanceMetrics={{
        avgTimePerCodingQuestion: performanceMetrics.avg_time_per_question,
        codingAccuracy: Math.round(performanceMetrics.coding_accuracy),
        theoryAccuracy: Math.round(performanceMetrics.theory_accuracy),
      }}
      scoreTrend={scoreTrend.map(item => ({...item, score: Math.round(item.score)}))}
    />
  );
}