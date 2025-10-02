// src/components/dashboard/DashboardClientPage.tsx (Updated)
'use client';

import Link from "next/link";
import StatCard from '@/components/dashboard/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Book, BarChart, Clock, SkipForward } from 'lucide-react';

// Define types for the goals
type Goal = {
  id: string;
  title: string;
} | null;

interface DashboardClientPageProps {
  userName: string | null | undefined;
  topicsCompleted: number;
  totalTopics: number;
  todaysGoal: Goal;
  nextTopic: Goal;
  lastVisitedTopicId?: string;
}

export default function DashboardClientPage({
  userName,
  topicsCompleted,
  totalTopics,
  todaysGoal,
  nextTopic,
  lastVisitedTopicId
}: DashboardClientPageProps) {
  const progressPercentage = totalTopics > 0 ? Math.round((topicsCompleted / totalTopics) * 100) : 0;
  
  const startLink = lastVisitedTopicId 
    ? `/learn/${lastVisitedTopicId}` 
    : (todaysGoal ? `/learn/${todaysGoal.id}` : '/learn');

  return (
    <div className="p-6 lg:p-8 flex flex-col gap-8">
      {/* Main Welcome & Today's Goal Card */}
      <Card className="col-span-1 lg:col-span-2 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800/50 dark:to-gray-900/50">
        <CardHeader>
          <CardTitle>Welcome back, {userName || 'Learner'}! 👋</CardTitle>
          <CardDescription>
            Ready to crush your goals today? Let's make some progress.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <h3 className="text-sm font-semibold text-gray-500">TODAY'S GOAL</h3>
                <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    {todaysGoal?.title || "You've completed your roadmap! 🎉"}
                </p>
            </div>
          <Link href={startLink}>
            <Button>{lastVisitedTopicId ? 'Continue where you left off' : "Let's Start"}</Button>
          </Link>
        </CardContent>
      </Card>

      {/* Quick Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Progress Snapshot"
          value={`${progressPercentage}%`}
          icon={BarChart}
        />
        <StatCard title="Streak Counter" value="🔥 0 days" icon={Activity} />
        <StatCard
          title="Topics Completed"
          value={`${topicsCompleted} / ${totalTopics}`}
          icon={Book}
        />
        {/* New Upcoming Topic Card */}
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Coming Up Next</CardTitle>
                <SkipForward className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-lg font-bold">{nextTopic?.title || 'Final Review'}</div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}