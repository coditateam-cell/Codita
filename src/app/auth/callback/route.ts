// src/app/auth/callback/route.ts (Corrected)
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
      // --- THE FIX IS HERE ---
      const cookieStore = await cookies(); // Added 'await'
      const refCode = cookieStore.get('referral_code')?.value;

      if (refCode) {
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
        }

        // The .delete() method now works on the resolved cookieStore
        cookieStore.delete('referral_code');
      }
      // --- END OF FIX ---
      
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}