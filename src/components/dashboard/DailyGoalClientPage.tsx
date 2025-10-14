// src/components/dashboard/DailyGoalClientPage.tsx (Upgraded)
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar as CalendarIcon, CheckCircle2, Circle, XCircle, Target, Trophy, TrendingUp } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO } from 'date-fns';
import Link from "next/link";

type Topic = { id: string; title: string; status: string; };
type Goal = { date: string; topics: Topic[]; isCompleted: boolean; };
type Schedule = { start: string | null; end: string | null; };
type DailyProgress = { log_date: string; completed: boolean; };

interface DailyGoalClientPageProps {
  todaysGoal: Goal;
  yesterdaysGoal: Goal;
  tomorrowsGoal: Goal;
  streak: number;
  schedule: Schedule;
  dailyProgress: DailyProgress[];
}

// A small component to render a list of topics without overflowing
const GoalTopicList = ({ topics }: { topics: Topic[] }) => {
    if (topics.length === 0) {
        return <p className="text-lg font-medium text-gray-500 dark:text-gray-400">Nothing scheduled for today!</p>;
    }

    return (
        <ul className="space-y-2">
            {topics.map(topic => (
                <li key={topic.id} className="flex items-center gap-3">
                    {topic.status === 'completed' 
                        ? <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                        : <Circle className="h-5 w-5 text-muted-foreground/50 flex-shrink-0" />
                    }
                    <Link href={`/learn/${topic.id}`} className="text-lg font-medium text-gray-800 dark:text-gray-200 hover:underline truncate">
                        {topic.title}
                    </Link>
                </li>
            ))}
        </ul>
    );
};

export default function DailyGoalClientPage({
  todaysGoal,
  yesterdaysGoal,
  tomorrowsGoal,
  streak,
  schedule,
  dailyProgress
}: DailyGoalClientPageProps) {
  
  const completedDays = new Set(dailyProgress.filter(p => p.completed).map(p => p.log_date));
  const modifiers = {
    completed: (date: Date) => completedDays.has(format(date, 'yyyy-MM-dd'))
  };

  return (
    <div className="p-6 lg:p-8 flex flex-col gap-8">
      {/* Top Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Yesterday's Goal</span>
              {yesterdaysGoal.topics.length > 0 && (
                yesterdaysGoal.isCompleted ? <CheckCircle2 className="h-6 w-6 text-green-500" /> : <XCircle className="h-6 w-6 text-red-500" />
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
             <GoalTopicList topics={yesterdaysGoal.topics} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/50 dark:to-indigo-900/50 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800 dark:text-blue-200">
                <Target className="h-6 w-6" />
                <span>Today's Focus</span>
            </CardTitle>
            <CardDescription>
                Here's what's on the agenda for today. Let's get it done!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GoalTopicList topics={todaysGoal.topics} />
          </CardContent>
        </Card>
      </div>

      {/* --- NEW SCHEDULE & STREAK SECTION --- */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp/> Your Schedule</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <div>
              <p className="font-semibold">Start Date:</p>
              <p className="text-muted-foreground">{schedule.start ? format(parseISO(schedule.start), 'PPP') : 'Not Set'}</p>
            </div>
             <div>
              <p className="font-semibold">Target End Date:</p>
              <p className="text-muted-foreground">{schedule.end ? format(parseISO(schedule.end), 'PPP') : 'Not Set'}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Trophy/> Learning Streak</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
                <div className="text-5xl font-bold">🔥 {streak}</div>
                <p className="text-sm text-muted-foreground">{streak === 1 ? 'day in a row!' : 'days in a row!'}</p>
            </CardContent>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle>Tomorrow's Plan</CardTitle>
          </CardHeader>
          <CardContent>
             <GoalTopicList topics={tomorrowsGoal.topics} />
          </CardContent>
        </Card>
      </div>

      {/* Calendar View */}
      <div>
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <CalendarIcon className="h-6 w-6" />
            Your Month at a Glance
        </h2>
        <Card>
            <CardContent className="p-0">
                <Calendar
                    mode="single"
                    className="p-3 w-full"
                    modifiers={modifiers}
                    modifiersClassNames={{ completed: 'bg-green-200 dark:bg-green-800 rounded-full' }}
                />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}