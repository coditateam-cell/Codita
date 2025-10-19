// src/components/dashboard/LeaderboardClientPage.tsx
'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Trophy, University, Globe } from "lucide-react";
import UserRankCard from './UserRankCard';
import UniversityRankingList from './UniversityRankingList';
import UserRankingList from './UserRankingList';
import { toast } from 'sonner';
import { Gift } from 'lucide-react'; // 1. Import the icon
import ReferralDialog from '../auth/ReferralDialog';
import { Button } from "@/components/ui/button";

// Define the types for our data
type UserRank = { rank: number; username: string; avatar_url: string; xp: number; };
type UniversityRank = { rank: number; university: string; user_count: number; total_xp: number; };
type CurrentUserRank = { global_rank: number; university_rank: number; xp: number; };

// FIX: Define type for initialData prop
type InitialData = {
    leaderboard: UserRank[] | UniversityRank[];
    currentUserRank: CurrentUserRank | null;
    type: string;
} | null;

export default function LeaderboardClientPage({ initialData }: { initialData: InitialData }) {
    const [activeTab, setActiveTab] = useState(initialData?.type || 'university');
    const [leaderboard, setLeaderboard] = useState<UserRank[] | UniversityRank[]>(initialData?.leaderboard || []);
    const [currentUserRank, setCurrentUserRank] = useState<CurrentUserRank | null>(initialData?.currentUserRank || null);
    const [isLoading, setIsLoading] = useState(!initialData);

    const fetchLeaderboard = async (type: string) => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/leaderboard?type=${type}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch data');
            setLeaderboard(data.leaderboard);
            setCurrentUserRank(data.currentUserRank);
            setActiveTab(type);
        } catch (error: unknown) {
            toast.error((error instanceof Error ? error.message : String(error)) || 'An unknown error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    const handleTabChange = (value: string) => {
        if (value !== activeTab) {
            fetchLeaderboard(value);
        }
    };
    
    return (
        <div className="container mx-auto p-4 md:p-8">
             <div className="text-center mb-8">
                <h1 className="text-4xl font-bold tracking-tight">Leaderboard</h1>
                <p className="text-muted-foreground mt-2">See where you stand among your peers and globally.</p>
            </div>

            {currentUserRank && <UserRankCard rankDetails={currentUserRank} />}

            <Tabs value={activeTab} onValueChange={handleTabChange} className="mt-8">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="university"><University className="mr-2 h-4 w-4" /> My University</TabsTrigger>
                    <TabsTrigger value="universities"><Globe className="mr-2 h-4 w-4" /> All Universities</TabsTrigger>
                    <TabsTrigger value="global"><Trophy className="mr-2 h-4 w-4" /> Global</TabsTrigger>
                </TabsList>

                <Card className="mt-4">
                    {activeTab === 'university' && (
                        <CardHeader className="flex-row items-center justify-between border-b">
                            <div>
                                <CardTitle>My University Rankings</CardTitle>
                                <CardDescription>See how you stack up against your peers.</CardDescription>
                            </div>
                            <ReferralDialog>
                                <Button>
                                    <Gift className="mr-2 h-4 w-4" />
                                    Refer a Friend & Earn 50 XP
                                </Button>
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
                                <TabsContent value="university">
                                    <UserRankingList users={leaderboard as UserRank[]} />
                                </TabsContent>
                                <TabsContent value="universities">
                                    <UniversityRankingList universities={leaderboard as UniversityRank[]} />
                                </TabsContent>
                                <TabsContent value="global">
                                    <UserRankingList users={leaderboard as UserRank[]} />
                                </TabsContent>
                            </>
                        )}
                    </CardContent>
                </Card>
            </Tabs>
        </div>
    );
}