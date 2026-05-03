// src/components/dashboard/AnalyticsClientPage.tsx (Upgraded for Phase 2)
'use client';
import { cn } from "@/lib/utils";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Clock, Target, ShieldCheck } from "lucide-react";

interface AnalyticsClientPageProps {
  activeCourseTitle: string; // <-- NEW PROP
  topicPerformance: { name: string, score: number }[];
  performanceMetrics: {
    avgTimePerCodingQuestion: string;
    codingAccuracy: number;
    theoryAccuracy: number;
  };
  scoreTrend: { week: string, score: number }[];
}

export default function AnalyticsClientPage({
  activeCourseTitle, // <-- Use the new prop
  topicPerformance,
  performanceMetrics,
  scoreTrend
}: AnalyticsClientPageProps) {

  // Helper function to determine the color for the heatmap
  const getPerformanceColor = (score: number) => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 70) return 'bg-green-300';
    if (score >= 50) return 'bg-yellow-300';
    return 'bg-red-400';
  };

  return (
    <div className="p-6 lg:p-8 flex flex-col gap-8">
      {/* --- HEADER IS UPDATED --- */}
      <div className="text-center">
        <h1 className="text-3xl font-bold">{activeCourseTitle} Analytics</h1>
        <p className="text-gray-500 mt-2">Discover your strengths and weaknesses for this course.</p>
      </div>
      {/* --- END OF UPDATE --- */}

      {/* Performance Metrics */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg. Time / Test Question</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performanceMetrics.avgTimePerCodingQuestion}</div>
            <p className="text-xs text-muted-foreground">For this course&apos;s tests</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Coding Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performanceMetrics.codingAccuracy}%</div>
            <p className="text-xs text-muted-foreground">For this course&apos;s questions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Theory Accuracy</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performanceMetrics.theoryAccuracy}%</div>
            <p className="text-xs text-muted-foreground">For this course&apos;s questions</p>
          </CardContent>
        </Card>
      </div>

      {/* Heatmap and Score Trend */}
      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Strong vs. Weak Topics</CardTitle>
            <CardDescription>Based on your test scores in this course.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topicPerformance.map((topic) => (
                <div key={topic.name} className="flex items-center">
                  <div className="flex-1 text-sm font-medium">{topic.name}</div>
                  <div className="flex items-center gap-2">
                    <div className="text-sm text-muted-foreground">{topic.score}%</div>
                    <div className={cn("w-20 h-4 rounded-full", getPerformanceColor(topic.score))} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Score Improvement</CardTitle>
            <CardDescription>Your average test score trend for this course.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
                <LineChart data={scoreTrend}>
                    <XAxis dataKey="week" stroke="#888888" fontSize={12} />
                    <YAxis stroke="#888888" fontSize={12} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)' }} />
                    <Legend />
                    <Line type="monotone" dataKey="score" stroke="#0088FE" name="Avg Score (%)" />
                </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}