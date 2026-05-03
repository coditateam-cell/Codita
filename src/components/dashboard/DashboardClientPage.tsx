// src/components/dashboard/DashboardClientPage.tsx (Upgraded for Phase 2)
'use client';

import Link from 'next/link';
import StatCard from '@/components/dashboard/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Book, BarChart, SkipForward, Circle, CheckCircle2, Target, Award } from 'lucide-react'; // Import Award

type Topic = { id: string; title: string; status: string };

// Interface is updated with new Phase 2 props
interface DashboardClientPageProps {
  userName: string | null | undefined;
  // --- PHASE 2 UPDATES ---
  activeCourseTitle: string; // NEW: The title of the user's active course
  courseXP: number; // NEW: The XP for the active course
  topicsCompleted: number; // This is now course-specific
  totalTopics: number; // This is now course-specific
  nextTopic: Topic | null; // This is now course-specific
  // --- END OF UPDATES ---
  todaysGoal: Topic[];
  streak: number;
  lastVisitedTopicId?: string;
}

export default function DashboardClientPage({
  userName,
  activeCourseTitle, // Use new prop
  courseXP, // Use new prop
  topicsCompleted,
  totalTopics,
  todaysGoal,
  streak,
  nextTopic,
  lastVisitedTopicId,
}: DashboardClientPageProps) {
  const progressPercentage = totalTopics > 0 ? Math.round((topicsCompleted / totalTopics) * 100) : 0;

  // Your link logic is correct. It will use the first uncompleted topic.
  const startLink = lastVisitedTopicId
    ? `/learn/${lastVisitedTopicId}`
    : todaysGoal.length > 0
    ? `/learn/${todaysGoal[0].id}`
    : '/learn';

  return (
    <div className="p-6 lg:p-8 flex flex-col gap-8">
      {/* Main Welcome & Today's Goal Card */}
      <Card className="col-span-1 lg:col-span-2 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-800/50 dark:to-gray-900/50">
        <CardHeader>
          <CardTitle>Welcome back, {userName || 'Learner'}! 👋</CardTitle>
          {/* --- PHASE 2 UPDATE --- */}
          <CardDescription>
            You are currently on the <span className="font-semibold text-primary">{activeCourseTitle}</span> track.
          </CardDescription>
          {/* --- END OF UPDATE --- */}
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-500 flex items-center gap-2">
              <Target /> TODAY&apos;S FOCUS
            </h3>
            {todaysGoal.length > 0 ? (
              <ul className="mt-2 space-y-2">
                {todaysGoal.map((topic) => {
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
        {/* --- PHASE 2 UPDATE: This card now shows Course Progress --- */}
        <StatCard
          title="Course Progress"
          value={`${progressPercentage}%`}
          icon={BarChart}
          footer={`${topicsCompleted} / ${totalTopics} topics`}
        />
        {/* --- END OF UPDATE --- */}

        {/* --- PHASE 2 UPDATE: This new card shows Course XP --- */}
        <StatCard 
          title="Course XP" 
          value={`🚀 ${courseXP} XP`} 
          icon={Award} 
          footer="XP for this course" 
        />
        {/* --- END OF UPDATE --- */}

        <StatCard 
          title="Streak" 
          value={`🔥 ${streak} days`} 
          icon={Activity} 
          footer="Your overall streak" 
        />

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coming Up Next</CardTitle>
            <SkipForward className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {/* --- PHASE 2 UPDATE: This now shows the next topic in the course --- */}
            <div className="text-lg font-bold">{nextTopic?.title || 'Course Complete!'}</div>
            {/* --- END OF UPDATE --- */}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}