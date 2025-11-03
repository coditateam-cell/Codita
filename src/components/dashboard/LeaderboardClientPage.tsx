// src/components/dashboard/LeaderboardClientPage.tsx
'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Trophy, University, Globe, BookMarked } from "lucide-react"; // Added BookMarked
import UserRankCard from './UserRankCard';
import UniversityRankingList from './UniversityRankingList';
import UserRankingList from './UserRankingList';
import { toast } from 'sonner';
import { Gift } from 'lucide-react';
import ReferralDialog from '../auth/ReferralDialog';
import { Button } from "@/components/ui/button";

// --- Types ---
type UserRank = { rank: number; username: string; avatar_url: string; xp: number; };
type UniversityRank = { rank: number; university: string; user_count: number; total_xp: number; };
type CurrentUserRank = { global_rank: number; university_rank: number; xp: number; };
// New type for course-specific rank card
type CurrentCourseRank = { course_rank: number; course_xp: number; course_title: string; };

type InitialData = {
  leaderboard: UserRank[] | UniversityRank[];
  currentUserRank: CurrentUserRank | null;
  type: string;
} | null;

// --- New Props Interface ---
interface LeaderboardClientPageProps {
  initialData: InitialData;
  activeCourseTitle: string;
}

export default function LeaderboardClientPage({ 
  initialData, 
  activeCourseTitle 
}: LeaderboardClientPageProps) {
  
  // State for the OUTER tabs
  const [mainScope, setMainScope] = useState('overall'); // 'overall' or 'course'

  // State for the INNER "Overall" tabs
  const [overallTab, setOverallTab] = useState(initialData?.type || 'university');
  const [overallLeaderboard, setOverallLeaderboard] = useState<UserRank[] | UniversityRank[]>(initialData?.leaderboard || []);
  const [currentUserRank, setCurrentUserRank] = useState<CurrentUserRank | null>(initialData?.currentUserRank || null);
  
  // State for the INNER "Course" tabs
  const [courseTab, setCourseTab] = useState('global'); // 'global' or 'university'
  const [courseLeaderboard, setCourseLeaderboard] = useState<UserRank[]>([]);
  const [currentCourseRank, setCurrentCourseRank] = useState<CurrentCourseRank | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  // --- Updated fetch function ---
  const fetchLeaderboard = async (type: string, scope: 'overall' | 'course') => {
    setIsLoading(true);
    try {
      // Pass the new 'scope' parameter to the API
      const response = await fetch(`/api/leaderboard?type=${type}&scope=${scope}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch data');

      if (scope === 'course') {
        setCourseLeaderboard(data.leaderboard);
        setCurrentCourseRank(data.currentCourseRank); // API now returns this
        setCourseTab(type);
      } else {
        setOverallLeaderboard(data.leaderboard);
        setCurrentUserRank(data.currentUserRank);
        setOverallTab(type);
      }
    } catch (error: unknown) {
      toast.error((error instanceof Error ? error.message : String(error)) || 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Handlers for INNER tabs ---
  const handleOverallTabChange = (value: string) => {
    if (value !== overallTab) {
      fetchLeaderboard(value, 'overall');
    }
  };

  const handleCourseTabChange = (value: string) => {
    if (value !== courseTab) {
      fetchLeaderboard(value, 'course');
    }
  };

  // --- Handler for OUTER tabs ---
  const handleMainScopeChange = (value: 'overall' | 'course') => {
    setMainScope(value);
    // If we've never fetched course data, fetch it now
    if (value === 'course' && courseLeaderboard.length === 0) {
      fetchLeaderboard(courseTab, 'course');
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground mt-2">See where you stand among your peers and globally.</p>
      </div>

      {/* --- Render Rank Cards based on ACTIVE main tab --- */}
      {/* --- Render Rank Cards based on ACTIVE main tab --- */}
      {mainScope === 'overall' && currentUserRank && (
        <>
          <h2 className="text-2xl font-semibold mb-4">Your Overall Rank</h2>
          <UserRankCard rankDetails={currentUserRank} />
        </>
      )}
      {mainScope === 'course' && currentCourseRank && (
         <>
           <h2 className="text-2xl font-semibold mb-4">
             {`Your Rank in "${currentCourseRank.course_title}"`}
           </h2>
           <UserRankCard 
             rankDetails={{
               global_rank: currentCourseRank.course_rank,
               university_rank: 0, 
               xp: currentCourseRank.course_xp
             }} 
           />
         </>
      )}

      {/* --- OUTER TABS --- */}
      <Tabs value={mainScope} onValueChange={(v) => handleMainScopeChange(v as any)} className="mt-8">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overall"><Trophy className="mr-2 h-4 w-4" /> Overall XP</TabsTrigger>
          <TabsTrigger value="course"><BookMarked className="mr-2 h-4 w-4" /> {activeCourseTitle}</TabsTrigger>
        </TabsList>

        {/* --- OUTER TAB 1: OVERALL XP --- */}
        <TabsContent value="overall">
          <Tabs value={overallTab} onValueChange={handleOverallTabChange} className="mt-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="university"><University className="mr-2 h-4 w-4" /> My University</TabsTrigger>
              <TabsTrigger value="universities"><Globe className="mr-2 h-4 w-4" /> All Universities</TabsTrigger>
              <TabsTrigger value="global"><Trophy className="mr-2 h-4 w-4" /> Global</TabsTrigger>
            </TabsList>
            
            <Card className="mt-4">
              {overallTab === 'university' && (
                <CardHeader className="flex-row items-center justify-between border-b">
                  <div>
                    <CardTitle>My University Rankings</CardTitle>
                    <CardDescription>See how you stack up against your peers.</CardDescription>
                  </div>
                  <ReferralDialog>
                    <Button><Gift className="mr-2 h-4 w-4" /> Refer & Earn 50 XP</Button>
                  </ReferralDialog>
                </CardHeader>
              )}
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <TabsContent value="university"><UserRankingList users={overallLeaderboard as UserRank[]} /></TabsContent>
                    <TabsContent value="universities"><UniversityRankingList universities={overallLeaderboard as UniversityRank[]} /></TabsContent>
                    <TabsContent value="global"><UserRankingList users={overallLeaderboard as UserRank[]} /></TabsContent>
                  </>
                )}
              </CardContent>
            </Card>
          </Tabs>
        </TabsContent>

        {/* --- OUTER TAB 2: CURRENT COURSE --- */}
        <TabsContent value="course">
          <Tabs value={courseTab} onValueChange={handleCourseTabChange} className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="global"><Trophy className="mr-2 h-4 w-4" /> Global (Course)</TabsTrigger>
              <TabsTrigger value="university"><University className="mr-2 h-4 w-4" /> My University (Course)</TabsTrigger>
            </TabsList>
            
            <Card className="mt-4">
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="flex justify-center items-center h-96">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <TabsContent value="global"><UserRankingList users={courseLeaderboard as UserRank[]} /></TabsContent>
                    <TabsContent value="universities"><UniversityRankingList universities={overallLeaderboard as UniversityRank[]} /></TabsContent>
                  </>
                )}
              </CardContent>
            </Card>
          </Tabs>
        </TabsContent>

      </Tabs>
    </div>
  );
}