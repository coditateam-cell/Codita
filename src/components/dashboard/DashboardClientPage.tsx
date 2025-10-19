// src/components/dashboard/DashboardClientPage.tsx (Upgraded)
'use client';

import Link from "next/link";
import StatCard from '@/components/dashboard/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Book, BarChart, SkipForward, Circle, CheckCircle2, Target } from 'lucide-react';

type Topic = { id: string; title: string; status: string; };

interface DashboardClientPageProps {
  userName: string | null | undefined;
  topicsCompleted: number;
  totalTopics: number;
  todaysGoal: Topic[]; // Now an array of topics
  streak: number;
  nextTopic: Topic | null;
  lastVisitedTopicId?: string;
}

export default function DashboardClientPage({
  userName,
  topicsCompleted,
  totalTopics,
  todaysGoal,
  streak,
  nextTopic,
  lastVisitedTopicId
}: DashboardClientPageProps) {
  const progressPercentage = totalTopics > 0 ? Math.round((topicsCompleted / totalTopics) * 100) : 0;
  
  const startLink = lastVisitedTopicId 
    ? `/learn/${lastVisitedTopicId}` 
    : (todaysGoal.length > 0 ? `/learn/${todaysGoal[0].id}` : '/learn');

  return (
    <div className="p-6 lg:p-8 flex flex-col gap-8">
      {/* Main Welcome & Today's Goal Card */}
      <Card className="col-span-1 lg:col-span-2 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800/50 dark:to-gray-900/50">
        <CardHeader>
          <CardTitle>Welcome back, {userName || 'Learner'}! 👋</CardTitle>
          <CardDescription>
            Ready to crush your goals today? Let&apos;s make some progress.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <h3 className="text-sm font-semibold text-gray-500 flex items-center gap-2"><Target/> TODAY&apos;S FOCUS</h3>
                {todaysGoal.length > 0 ? (
                    <ul className="mt-2 space-y-2">
                        {todaysGoal.map(topic => {
                            const isCompleted = topic.status === 'completed' || topic.status === 'advanced_completed';
                            return (
                                <li key={topic.id} className="flex items-center gap-3">
                                    {isCompleted ? (
                                        <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                                    ) : (
                                        <Circle className="h-5 w-5 text-muted-foreground/50 flex-shrink-0" />
                                    )}
                                    <p className="text-xl font-bold text-gray-800 dark:text-gray-100 truncate">{topic.title}</p>
                                </li>
                            );
                        })}
                        {/* --- END OF UPDATE --- */}
                    </ul>
                ) : (
                    <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
                        You&apos;ve completed your roadmap! 🎉
                    </p>
                )}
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
        <StatCard title="Streak Counter" value={`🔥 ${streak} days`} icon={Activity} />
        <StatCard
          title="Topics Completed"
          value={`${topicsCompleted} / ${totalTopics}`}
          icon={Book}
        />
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