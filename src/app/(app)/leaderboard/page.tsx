// src/app/(app)/leaderboard/page.tsx (Corrected)
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import LeaderboardClientPage from "@/components/dashboard/LeaderboardClientPage";
import { Toaster } from "@/components/ui/sonner";

export const dynamic = 'force-dynamic';

// --- FIX: Define the types to match the client component's expectations ---
// --- FIX: Define the types to match the client component's expectations ---
type UserRank = { rank: number; username: string; avatar_url: string; xp: number; };
type UniversityRank = { rank: number; university: string; user_count: number; total_xp: number; };
type CurrentUserRank = { global_rank: number; university_rank: number; xp: number; };
type InitialData = {
    leaderboard: UserRank[] | UniversityRank[];
    currentUserRank: CurrentUserRank | null;
    type: string;
    activeCourseTitle: string; // <-- ADD THIS
} | null;

// This function now directly fetches data from Supabase, just like the API route does.
async function getLeaderboardData(type = 'university'): Promise<InitialData> {
    const supabase = await createServer();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    try {
        // --- START MODIFICATION ---
        // Fetch profile and active course title
        // --- START FIX ---
        // 1. Fetch profile (simple query, same as API route)
        const { data: profile } = await supabase
          .from('profiles')
          .select('university, active_enrollment_id') // Use the simple select
          .eq('id', user.id)
          .single();

        // 2. Fetch active course title separately (this is more robust)
        let activeCourseTitle = "Current Course";
        if (profile?.active_enrollment_id) {
          const { data: enrollment } = await supabase
            .from('user_enrollments')
            .select('path:career_paths(title)')
            .eq('id', profile.active_enrollment_id)
            .single();
          if (enrollment && (enrollment.path as any)?.title) {
            activeCourseTitle = (enrollment.path as any).title;
          }
        }
        // --- END FIX ---
        const { data: userRankingDetails } = await supabase.rpc('get_user_ranking_details', { p_user_id: user.id }).single();

        let leaderboardData: UserRank[] | UniversityRank[] | null = null;
        
        if (type === 'universities') {
            const { data } = await supabase.rpc('get_university_leaderboard');
            leaderboardData = data;
        } else {
            const universityFilter = type === 'university' ? profile?.university : null;
            const { data } = await supabase.rpc('get_leaderboard', { university_filter: universityFilter });
            leaderboardData = data;
        }

        return {
            leaderboard: leaderboardData || [],
            currentUserRank: userRankingDetails as CurrentUserRank | null,
            type,
            activeCourseTitle: activeCourseTitle, // <-- ADD THIS
        };
    } catch (error) {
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
            <LeaderboardClientPage 
              initialData={initialData} 
              activeCourseTitle={initialData?.activeCourseTitle || "Current Course"}
            />
        </>
    );
}
