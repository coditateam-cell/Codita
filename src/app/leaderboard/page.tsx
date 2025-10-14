// src/app/(dashboard)/leaderboard/page.tsx (Corrected)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import LeaderboardClientPage from "@/components/dashboard/LeaderboardClientPage";
import { Toaster } from "@/components/ui/sonner";

export const dynamic = 'force-dynamic';

// This function now directly fetches data from Supabase, just like the API route does.
async function getLeaderboardData(type = 'university') {
    const supabase = await createServer();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    try {
        const { data: profile } = await supabase.from('profiles').select('university').eq('id', user.id).single();
        const { data: userRankingDetails } = await supabase.rpc('get_user_ranking_details', { p_user_id: user.id }).single();

        let leaderboardData: any;
        
        if (type === 'universities') {
            const { data } = await supabase.rpc('get_university_leaderboard');
            leaderboardData = data;
        } else {
            const universityFilter = type === 'university' ? profile?.university : null;
            const { data } = await supabase.rpc('get_leaderboard', { university_filter: universityFilter });
            leaderboardData = data;
        }

        return {
            leaderboard: leaderboardData,
            currentUserRank: userRankingDetails,
            type,
        };
    } catch (error: any) {
        console.error("Failed to fetch leaderboard data directly:", error);
        return null;
    }
}

export default async function LeaderboardPage() {
    const supabase = await createServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return redirect('/login');
    }

    // Fetch the initial data directly.
    const initialData = await getLeaderboardData('university');

    return (
        <>
            <Toaster richColors position="top-center" />
            <LeaderboardClientPage initialData={initialData} />
        </>
    );
}