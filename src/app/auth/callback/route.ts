// src/app/auth/callback/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  if (code) {
    const supabase = await createServer();
    const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && session) {
      const cookieStore = await cookies(); 
      const refCode = cookieStore.get('referral_code')?.value;

      if (refCode) {
        const { data: referrer } = await supabase
          .from('profiles')
          .select('id')
          .eq('referral_code', refCode)
          .single();

        if (referrer) {
          // Update the new user's profile
          await supabase
            .from('profiles')
            .update({ referred_by: referrer.id })
            .eq('id', session.user.id);

          // --- THIS IS THE FIX ---
          // Award 50 XP to the person who referred them
          await supabase.rpc('award_xp', {
            p_user_id: referrer.id, // The ID of the person who owns the referral code
            p_amount: 50,
            p_description: `Referred new user ${session.user.email || session.user.id}`
          });

          await supabase.from('notifications').insert({
            user_id: referrer.id, // The ID of the referrer
            title: 'Referral Successful! +50 XP 🎉',
            body: `Your friend (${session.user.email || 'a new user'}) has joined Codita!`,
            link_href: '/leaderboard'
          });
          // --- END OF FIX ---
        }

        cookieStore.delete('referral_code');
      }
      
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}