// src/app/(dashboard)/analytics/page.tsx

import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AnalyticsClientPage from "@/components/dashboard/AnalyticsClientPage";

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  // --- Placeholder Data Generation ---
  // In the future, this data would come from complex queries on user's test results.

  // 1. Heatmap Data: Strong vs. Weak Topics
  // We'll simulate performance scores for a few topics.
  const topicPerformance = [
    { name: 'Variables & Data Types', score: 95 }, // Strong
    { name: 'Loops & Iteration', score: 88 },      // Strong
    { name: 'Functions', score: 65 },              // Average
    { name: 'Object-Oriented Programming', score: 45 }, // Weak
    { name: 'Error Handling', score: 75 },         // Average
    { name: 'File I/O', score: 91 },               // Strong
    { name: 'List Comprehensions', score: 55 },    // Weak
  ];

  // 2. Performance Metrics
  const performanceMetrics = {
    avgTimePerCodingQuestion: '1m 32s', // Placeholder string
    codingAccuracy: 82, // Percentage
    theoryAccuracy: 91, // Percentage
  };

  // 3. Score Improvement Over Time
  const scoreTrend = [
    { week: 'Week 1', score: 60 },
    { week: 'Week 2', score: 68 },
    { week: 'Week 3', score: 75 },
    { week: 'Week 4', score: 85 },
  ];

  return (
    <AnalyticsClientPage
      topicPerformance={topicPerformance}
      performanceMetrics={performanceMetrics}
      scoreTrend={scoreTrend}
    />
  );
}