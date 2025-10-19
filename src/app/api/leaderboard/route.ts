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
  const type = searchParams.get('type') || 'university'; // Default to university

  try {
    // Fetch the current user's profile to get their university
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('university')
      .eq('id', user.id)
      .single();

    if (profileError) throw profileError;

    // Fetch the user's specific ranking details for all leaderboards
    const { data: userRankingDetails, error: userRankingError } = await supabase
      .rpc('get_user_ranking_details', { p_user_id: user.id })
      .single();

    if (userRankingError) throw userRankingError;

    // FIX: Define specific type for leaderboardData
    let leaderboardData: UserRank[] | UniversityRank[] | null = null;
    
    if (type === 'universities') {
      // Fetch the leaderboard of all universities
      const { data, error } = await supabase.rpc('get_university_leaderboard');
      if (error) throw error;
      leaderboardData = data;

    } else {
      // Fetch the user-based leaderboard (either global or university-specific)
      const universityFilter = type === 'university' ? profile?.university : null;
      const { data, error } = await supabase.rpc('get_leaderboard', { university_filter: universityFilter });
      if (error) throw error;
      leaderboardData = data;
    }

    return NextResponse.json({
      leaderboard: leaderboardData,
      currentUserRank: userRankingDetails,
      type,
    });

  } catch (error: unknown) { // FIX: Use unknown or Error
    console.error('Error fetching leaderboard data:', error);
    return NextResponse.json({ error: (error instanceof Error ? error.message : String(error)) || 'An unknown error occurred' }, { status: 500 });
  }
}