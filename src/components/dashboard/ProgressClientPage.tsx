// src/components/dashboard/ProgressClientPage.tsx (Upgraded for Phase 2)
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import type { PieLabelRenderProps} from 'recharts';
import { BarChart2, CheckCircle, Percent, ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";
import { useMemo } from "react";

// --- INTERFACE IS UPDATED ---
interface ProgressClientPageProps {
  activeCourseTitle: string; // NEW: The title of the user's active course
  progressData: { name: string, value: number }[];
  dailyScoreData: { name: string, score: number }[];
  stats: {
    questionsAttempted: number;
    averageScore: number;
    currentLevel: string;
  };
  totalTopics: number;
  completedTopics: number;
  weekOffset: number;
}
// --- END OF UPDATE ---

const COLORS = ['#0088FE', '#E0E0E0']; // Pie chart colors

const renderCustomPieLabel = (props: PieLabelRenderProps) => {
  const { name, percent } = props;
  const numericPercent = typeof percent === 'number' ? percent : 0;
  if (!numericPercent) return name;
  return `${name} ${(numericPercent * 100).toFixed(0)}%`;
};

export default function ProgressClientPage({
    activeCourseTitle, // Use the new prop
    progressData,
    dailyScoreData,
    stats,
    totalTopics,
    completedTopics,
    weekOffset
}: ProgressClientPageProps) {

  const progressPercentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const hasActivity = useMemo(() => dailyScoreData.some(d => d.score > 0), [dailyScoreData]);

  return (
    <div className="p-6 lg:p-8 flex flex-col gap-8">
      {/* --- HEADER IS UPDATED --- */}
      <div className="text-center">
        <h1 className="text-3xl font-bold">{activeCourseTitle}</h1>
        <p className="text-gray-500 mt-2">Here is the progress overview for your active course.</p>
      </div>
      {/* --- END OF UPDATE --- */}

      {/* Stat Cards (All are now course-specific) */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Course Progress</CardTitle><BarChart2 className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{progressPercentage}%</div><p className="text-xs text-muted-foreground">{completedTopics} of {totalTopics} topics completed</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Questions Attempted</CardTitle><CheckCircle className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.questionsAttempted}</div><p className="text-xs text-muted-foreground">For this course</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Average Test Score</CardTitle><Percent className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.averageScore > 0 ? `${stats.averageScore}%` : 'N/A'}</div><p className="text-xs text-muted-foreground">For this course&apos;s tests</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Current Level</CardTitle><BarChart2 className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.currentLevel}</div><p className="text-xs text-muted-foreground">Based on course progress</p></CardContent></Card>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Topics Breakdown Pie Chart */}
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

        {/* Daily Score Chart */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Daily Score (%)</CardTitle>
                  <CardDescription>Your daily performance (course-specific).</CardDescription>
                </div>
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
             {/* --- LOGIC IS UPDATED: Show N/A for 0% avg score --- */}
             {hasActivity && stats.averageScore > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={dailyScoreData}>
                        <XAxis
                          dataKey="name"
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
                          domain={[0, 100]}
                          label={{ value: 'Score %', angle: -90, position: 'insideLeft', offset: 10, style: { textAnchor: 'middle', fill: '#888' } }}
                        />
                        <Tooltip wrapperClassName="!bg-background !border-border" />
                        <Legend />
                        <Bar dataKey="score" fill="#8884d8" name="Daily Score (%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
             ) : (
                <div className="flex h-[250px] items-center justify-center text-center text-muted-foreground">
                    <p>No activity recorded for this period. <br/> Complete some topics or tests to see your stats.</p>
                </div>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}