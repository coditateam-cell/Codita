// src/components/dashboard/ProgressClientPage.tsx (Final Version)
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import type { PieLabelRenderProps } from 'recharts';
import { BarChart2, CheckCircle, Percent, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import { useMemo } from "react";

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
  weekOffset: number;
}

const COLORS = ['#0088FE', '#E0E0E0'];

const renderCustomPieLabel = (props: PieLabelRenderProps) => {
  const { name } = props;
  const percent = (props as any).percent as number;
  if (!percent) return name;
  return `${name} ${(percent * 100).toFixed(0)}%`;
};

export default function ProgressClientPage({ 
    progressData, 
    timeSpentData,
    stats,
    totalTopics,
    completedTopics,
    weekOffset
}: ProgressClientPageProps) {
  const progressPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const hasActivity = useMemo(() => timeSpentData.some(d => d.hours > 0), [timeSpentData]);

  return (
    <div className="p-6 lg:p-8 flex flex-col gap-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Your Progress Overview</h1>
        <p className="text-gray-500 mt-2">Track your journey, stay motivated, and see how far you've come.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Stat Cards */}
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Overall Progress</CardTitle><BarChart2 className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{progressPercentage}%</div><p className="text-xs text-muted-foreground">{completedTopics} of {totalTopics} topics completed</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Questions Attempted</CardTitle><CheckCircle className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.questionsAttempted}</div><p className="text-xs text-muted-foreground">Keep up the practice!</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Average Test Score</CardTitle><Percent className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.averageScore}%</div><p className="text-xs text-muted-foreground">Aiming for mastery</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Current Level</CardTitle><BarChart2 className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.currentLevel}</div><p className="text-xs text-muted-foreground">Based on your progress</p></CardContent></Card>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Topics Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={progressData} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="#8884d8" dataKey="value" label={renderCustomPieLabel}>
                  {progressData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
                {/* 2. Update CardTitle and add description */}
                <div>
                  <CardTitle>Daily Activity</CardTitle>
                  <CardDescription>Your hours spent this week.</CardDescription>
                </div>
                {/* 3. Your pagination logic is already perfect and needs no changes */}
                <div className="flex gap-2">
                    <Link href={`/progress?weekOffset=${weekOffset + 1}`}>
                        <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
                    </Link>
                    <Link href={`/progress?weekOffset=${Math.max(0, weekOffset - 1)}`}>
                         <Button variant="outline" size="icon" disabled={weekOffset === 0}><ArrowRight className="h-4 w-4" /></Button>
                    </Link>
                </div>
            </div>
          </CardHeader>
          <CardContent>
             {hasActivity ? (
                <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={timeSpentData}>
                        {/* 4. Update the XAxis and YAxis */}
                        <XAxis 
                          dataKey="name" // This will now be "Mon", "Tue", "Wed", etc.
                          stroke="#888888" 
                          fontSize={12} 
                          axisLine={false} 
                          tickLine={false} 
                        />
                        <YAxis 
                          stroke="#888888" 
                          fontSize={12} 
                          axisLine={false} 
                          tickLine={false} 
                          allowDecimals={false} 
                          domain={[0, 'auto']} 
                          label={{ value: 'Hours', angle: -90, position: 'insideLeft', offset: 10, style: { textAnchor: 'middle', fill: '#888' } }}
                        />
                        <Tooltip wrapperClassName="!bg-background !border-border" />
                        <Legend />
                        <Bar dataKey="hours" fill="#0088FE" name="Hours Spent" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
             ) : (
                <div className="flex h-[250px] items-center justify-center text-center text-muted-foreground">
                    <p>No activity recorded for this period.</p>
                </div>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}