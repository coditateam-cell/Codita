// src/app/(dashboard)/analytics/page.tsx (Final Corrected Version)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AnalyticsClientPage from "@/components/dashboard/AnalyticsClientPage";

export const dynamic = 'force-dynamic';

// Define the shape of the data we expect from our Supabase functions.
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

  // --- Fetch all analytics data in parallel ---
  const [
    { data: topicPerformanceData, error: topicError },
    { data: performanceMetricsData, error: metricsError },
    { data: scoreTrendData, error: trendError }
  ] = await Promise.all([
    supabase.rpc('get_topic_performance', { p_user_id: user.id }),
    supabase.rpc('get_performance_metrics', { p_user_id: user.id }).single(),
    supabase.rpc('get_score_trend', { p_user_id: user.id })
  ]);

  if (topicError || metricsError || trendError) {
    console.error({ topicError, metricsError, trendError });
    return <p className="p-4 text-red-500">Could not load your analytics.</p>;
  }

  // --- THIS IS THE FIX ---
  // Use the fetched data, providing a full, type-safe default object
  // for performanceMetrics to handle the case where the RPC returns null.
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


  // --- END OF FIX ---

  return (
    <AnalyticsClientPage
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