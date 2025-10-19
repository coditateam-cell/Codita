// src/components/dashboard/DashboardClientPage.tsx (Corrected)
'use client';

import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import StatCard from '@/components/dashboard/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Book, BarChart } from 'lucide-react';

interface DashboardClientPageProps {
  userName: string | null | undefined;
  topicsCompleted: number;
  totalTopics: number;
}

export default function DashboardClientPage({
  userName,
  topicsCompleted,
  totalTopics,
}: DashboardClientPageProps) {
  const progressPercentage = totalTopics > 0 ? Math.round((topicsCompleted / totalTopics) * 100) : 0;

  return (
    // The DashboardLayout wrapper is removed.
    // We now render the sidebar and main content side-by-side.
    <div className="flex h-full">
      <DashboardSidebar />
      <main className="flex-1 p-6 lg:p-8">
        <div className="flex flex-col gap-6">
          <Card className="col-span-1 lg:col-span-2 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800/50 dark:to-gray-900/50">
            <CardHeader>
              <CardTitle>Welcome back, {userName || 'Learner'}! 👋</CardTitle>
              <CardDescription>
                Ready to crush your goals today? Let&apos;s make some progress.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button>Start from where you left</Button>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
          </div>
        </div>
      </main>
    </div>
  );
}