// src/app/api/leaderboard/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// FIX: Define expected types (consider sharing types with the page component)
type UserRank = { rank: number; username: string; avatar_url: string; xp: number; };
type UniversityRank = { rank: number; university: string; user_count: number; total_xp: number; };

export async function GET(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'university';
  const scope = searchParams.get('scope') || 'global'; // <-- NEW: 'global' or 'course'

  try {
    // Fetch the current user's profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('university, active_enrollment_id') // <-- NEW: get active_enrollment_id
      .eq('id', user.id)
      .single();

    if (profileError) throw profileError;

    // Fetch the user's specific ranking details for all leaderboards
    const { data: userRankingDetails, error: userRankingError } = await supabase
      .rpc('get_user_ranking_details', { p_user_id: user.id })
      .single();

    if (userRankingError) throw userRankingError;

    // FIX: Define specific type for leaderboardData
    let leaderboardData: any = null;
    let courseDetails: any = null; // To store course-specific rank

    if (scope === 'course') {
      // --- NEW: COURSE LEADERBOARD LOGIC ---
      if (!profile?.active_enrollment_id) {
        throw new Error("User has no active course enrollment.");
      }

      // 1. Get user's course-specific rank details
      const { data: activeEnrollment } = await supabase
        .from('user_enrollments')
        .select('path_id')
        .eq('id', profile.active_enrollment_id)
        .single();
      
      if (!activeEnrollment) throw new Error("Active enrollment not found.");

      const { data: courseRankData, error: courseRankError } = await supabase
        .rpc('get_course_user_ranking_details', {
          p_user_id: user.id,
          p_path_id: activeEnrollment.path_id,
        })
        .single();
      if (courseRankError) throw courseRankError;
      courseDetails = courseRankData;

      // 2. Get the course leaderboard (Global or University)
      const universityFilter = type === 'university' ? profile?.university : null;
      const { data, error } = await supabase.rpc('get_course_leaderboard', {
        p_path_id: activeEnrollment.path_id,
        university_filter: universityFilter,
      });
      if (error) throw error;
      leaderboardData = data;

    } else {
      // --- OLD: GLOBAL LEADERBOARD LOGIC ---
      if (type === 'universities') {
        const { data, error } = await supabase.rpc('get_university_leaderboard');
        if (error) throw error;
        leaderboardData = data;
      } else {
        const universityFilter = type === 'university' ? profile?.university : null;
        const { data, error } = await supabase.rpc('get_leaderboard', {
          university_filter: universityFilter,
        });
        if (error) throw error;
        leaderboardData = data;
      }
    }

    return NextResponse.json({
      leaderboard: leaderboardData,
      currentUserRank: userRankingDetails, // Global rank card
      currentCourseRank: courseDetails, // NEW: Course-specific rank card
      type,
      scope,
    });

  } catch (error: unknown) { // FIX: Use unknown or Error
    console.error('Error fetching leaderboard data:', error);
    return NextResponse.json({ error: (error instanceof Error ? error.message : String(error)) || 'An unknown error occurred' }, { status: 500 });
  }
}