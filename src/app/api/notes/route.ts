// src/app/api/notes/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET all notes for the current user
export async function GET() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('user_notes')
    .select('*, topic:topics(id, title)')
    .eq('user_id', user.id)
    .order('last_updated_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}


// POST (upsert) a note for a topic
export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { topicId, note_content } = await request.json();

  if (!topicId || note_content === undefined) {
    return NextResponse.json({ error: 'Topic ID and note content are required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('user_notes')
    .upsert(
      { user_id: user.id, topic_id: topicId, note_content: note_content, last_updated_at: new Date().toISOString() },
      { onConflict: 'user_id, topic_id' }
    )
    .select()
    .single();

  if (error) {
    console.error("Error upserting note:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}