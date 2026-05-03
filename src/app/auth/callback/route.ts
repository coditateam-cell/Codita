// src/app/auth/callback/route.ts (Upgraded for Smooth Pipeline)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = await createServer();
    const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && session) {
      const cookieStore = await cookies(); 
      const refCode = cookieStore.get('referral_code')?.value;

      if (refCode) {
        // ... (Your existing referral logic is perfect and remains unchanged) ...
        const { data: referrer } = await supabase
          .from('profiles')
          .select('id')
          .eq('referral_code', refCode)
          .single();

        if (referrer) {
          await supabase
            .from('profiles')
            .update({ referred_by: referrer.id })
            .eq('id', session.user.id);

          await supabase.rpc('award_xp', {
            p_user_id: referrer.id,
            p_amount: 50,
            p_description: `Referred new user ${session.user.email || session.user.id}`
          });

          await supabase.from('notifications').insert({
            user_id: referrer.id,
            title: 'Referral Successful! +50 XP 🎉',
            body: `Your friend (${session.user.email || 'a new user'}) has joined Codita!`,
            link_href: '/leaderboard'
          });
        }
        cookieStore.delete('referral_code');
      }
      
      // --- START OF PIPELINE FIX ---
      // Instead of just redirecting, let's find out where the user *should* go.
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('username, active_course_id')
        .eq('id', session.user.id)
        .single();

      // 1. If user has no username, they *must* complete their profile first.
      if (!profile?.username) {
        return NextResponse.redirect(`${origin}/complete-profile`);
      }

      // 2. If user has a profile but no course, send them to the catalog.
      if (!profile?.active_course_id) {
        return NextResponse.redirect(`${origin}/courses`);
      }

      // 3. If user has a profile AND a course, send them to the dashboard.
      return NextResponse.redirect(`${origin}/dashboard`);
      // --- END OF PIPELINE FIX ---

    }
  }

  // Default error redirect
  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}