// src/app/api/activity-log/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { date, duration } = await request.json();

  if (!date || duration === undefined) {
    return NextResponse.json({ error: 'Date and duration are required.' }, { status: 400 });
  }

  // Call the secure RPC function to log the activity
  const { error } = await supabase.rpc('log_user_activity', {
    p_log_date: date,
    p_duration_seconds: duration,
  });

  if (error) {
    console.error('Error logging activity:', error);
    return NextResponse.json({ error: 'Failed to log activity.' }, { status: 500 });
  }

  return NextResponse.json({ message: 'Activity logged.' });
}