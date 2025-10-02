// src/components/dashboard/DailyGoalClientPage.tsx
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Circle, XCircle, Calendar as CalendarIcon, Target } from "lucide-react";
import { Calendar } from "@/components/ui/calendar"; // You'll create this next

// Define a type for our goal objects for better type safety
type Goal = {
  id: string;
  title: string;
  status: string;
} | null;

interface DailyGoalClientPageProps {
  todaysGoal: Goal;
  yesterdaysGoal: Goal;
  tomorrowsGoal: Goal;
  streak: number;
  roadmapData: any[]; // We'll refine this later
}

export default function DailyGoalClientPage({
  todaysGoal,
  yesterdaysGoal,
  tomorrowsGoal,
  streak,
  roadmapData,
}: DailyGoalClientPageProps) {
  
  // Helper to render the status icon
  const renderStatusIcon = (goal: Goal) => {
    if (!goal) return null;
    if (goal.status === 'completed') {
      return <CheckCircle2 className="h-6 w-6 text-green-500" />;
    }
    // Assuming 'not_started' or other statuses are incomplete
    return <XCircle className="h-6 w-6 text-red-500" />;
  };

  return (
    <div className="p-6 lg:p-8 flex flex-col gap-8">
      {/* Top Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Yesterday's Goal */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Yesterday's Goal</span>
              {renderStatusIcon(yesterdaysGoal)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
              {yesterdaysGoal?.title || "No goal set."}
            </p>
          </CardContent>
        </Card>

        {/* Today's Goal (Highlighted) */}
        <Card className="lg:col-span-2 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/50 dark:to-indigo-900/50 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-blue-800 dark:text-blue-200">
                <div className="flex items-center gap-2">
                    <Target className="h-6 w-6" />
                    <span>Today's Goal</span>
                </div>
              {todaysGoal?.status === 'completed' 
                ? <CheckCircle2 className="h-6 w-6 text-green-500" />
                : <Circle className="h-6 w-6 text-gray-400" />
              }
            </CardTitle>
            <CardDescription>
                This is your main focus for today. Let's get it done!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {todaysGoal?.title || "Time to set a new goal!"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Middle Section */}
      <div className="grid gap-6 md:grid-cols-3">
          {/* Tomorrow's Goal */}
        <Card>
          <CardHeader>
            <CardTitle>Tomorrow's Goal</CardTitle>
          </CardHeader>
          <CardContent>
             <p className="text-md font-medium text-gray-500 dark:text-gray-400">
              {tomorrowsGoal?.title || "Plan ahead!"}
            </p>
          </CardContent>
        </Card>

        {/* Streak Counter */}
        <Card className="flex flex-col items-center justify-center text-center">
            <CardHeader>
                <CardTitle>Streak</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-5xl font-bold">🔥 {streak}</div>
                <p className="text-sm text-gray-500">days in a row!</p>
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
                    // We can add logic later to highlight days with goals
                />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}