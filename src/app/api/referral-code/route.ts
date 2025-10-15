// src/app/api/referral-code/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('referral_code')
    .eq('id', user.id)
    .single();

  if (error || !data) {
    console.error('Error fetching referral code:', error);
    return NextResponse.json({ error: 'Could not find referral code.' }, { status: 404 });
  }

  return NextResponse.json({ referralCode: data.referral_code });
}