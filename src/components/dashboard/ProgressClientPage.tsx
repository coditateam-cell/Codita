// src/components/dashboard/ProgressClientPage.tsx (Corrected with Safe Pie Label)
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import type { PieLabelRenderProps } from 'recharts';
import { Target, BarChart2, CheckCircle, Percent } from "lucide-react";

interface ProgressClientPageProps {
  progressData: { name: string, value: number }[];
  timeSpentData: { name: string, hours: number }[];
  stats: {
    questionsAttempted: number;
    averageScore: number;
    currentLevel: string;
  };
  totalTopics: number;
  completedTopics: number;
}

const COLORS = ['#0088FE', '#E0E0E0']; // Blue for completed, Gray for remaining

// --- THIS IS THE FIX ---
// A custom label rendering function that safely handles the props
const renderCustomPieLabel = (props: PieLabelRenderProps) => {
  const { name } = props;
  // We cast to `any` here because of a known issue where recharts types
  // don't correctly expose the 'percent' property on PieLabelRenderProps.
  const percent = (props as any).percent as number;

  if (!percent) {
    return name;
  }

  return `${name} ${(percent * 100).toFixed(0)}%`;
};
// --- END OF FIX ---

export default function ProgressClientPage({ 
    progressData, 
    timeSpentData,
    stats,
    totalTopics,
    completedTopics
}: ProgressClientPageProps) {
  const progressPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  
  return (
    <div className="p-6 lg:p-8 flex flex-col gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Your Progress Overview</h1>
        <p className="text-gray-500 mt-2">Track your journey, stay motivated, and see how far you've come.</p>
      </div>

      {/* Main Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{progressPercentage}%</div>
                <p className="text-xs text-muted-foreground">{completedTopics} of {totalTopics} topics completed</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Questions Attempted</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{stats.questionsAttempted}</div>
                <p className="text-xs text-muted-foreground">Keep up the practice!</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Average Test Score</CardTitle>
                <Percent className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{stats.averageScore}%</div>
                <p className="text-xs text-muted-foreground">Aiming for mastery</p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Current Level</CardTitle>
                <BarChart2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{stats.currentLevel}</div>
                <p className="text-xs text-muted-foreground">Based on your progress</p>
            </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Topics Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={progressData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={renderCustomPieLabel} // Use the custom render function
                >
                  {progressData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Activity</CardTitle>
          </CardHeader>
          <CardContent>
             <ResponsiveContainer width="100%" height={250}>
                <BarChart data={timeSpentData}>
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} />
                    <YAxis stroke="#888888" fontSize={12} />
                    <Tooltip wrapperClassName="!bg-background !border-border" />
                    <Legend />
                    <Bar dataKey="hours" fill="#0088FE" name="Hours Spent" />
                </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}