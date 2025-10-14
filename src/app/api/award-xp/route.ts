// src/app/api/award-xp/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { amount, description } = await request.json();

  if (!amount || typeof amount !== 'number') {
    return NextResponse.json({ error: 'A valid amount is required.' }, { status: 400 });
  }

  // Call the secure RPC function 'award_xp' in Supabase
  const { error } = await supabase.rpc('award_xp', {
    p_user_id: user.id,
    p_amount: amount,
    p_description: description || null // Optional description
  });

  if (error) {
    console.error('Error awarding XP:', error);
    return NextResponse.json({ error: 'Failed to award XP.' }, { status: 500 });
  }

  return NextResponse.json({ message: `Successfully awarded ${amount} XP!` });
}