// src/app/api/test-attempt/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { test_id, score, time_taken_seconds, answers } = await request.json();

  if (!test_id || score === undefined || time_taken_seconds === undefined || !answers) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const { error } = await supabase
    .from('user_test_attempts')
    .insert({
      user_id: user.id,
      test_id,
      score,
      time_taken_seconds,
      answers,
    });

  if (error) {
    console.error("Error saving test attempt:", error);
    return NextResponse.json({ error: "Failed to save test attempt" }, { status: 500 });
  }

  return NextResponse.json({ message: 'Test attempt saved successfully' });
}