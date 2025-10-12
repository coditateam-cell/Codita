// src/app/api/progress/route.ts (Corrected)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await  createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { topicId, level } = await request.json();

  // This check is now corrected to allow `null` for the level
  if (!topicId || level === undefined) {
    return NextResponse.json({ error: 'Topic ID and level are required' }, { status: 400 });
  }

  // Upsert the progress with the new mastery level
  const { error } = await supabase.from('user_topic_progress').upsert({
    user_id: user.id,
    topic_id: topicId,
    level: level,
  }, { onConflict: 'user_id, topic_id' });

  if (error) {
    console.error('Error saving test progress:', error);
    return NextResponse.json({ error: 'Failed to save progress' }, { status: 500 });
  }

  return NextResponse.json({ message: 'Progress saved successfully' });
}