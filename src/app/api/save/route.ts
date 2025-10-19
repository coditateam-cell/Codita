// src/app/api/save/route.ts (Updated)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET handler to fetch all saved questions OR topics
export async function GET(request: Request) {
  const supabase = await createServer();
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'questions'; // Default to questions

    if (type === 'questions') {
      const { data, error } = await supabase
        .from('user_saved_items')
        .select('question:questions(*, topic:topics(title))')
        .eq('user_id', user.id)
        .not('question_id', 'is', null);
      
      if (error) throw error;
      return NextResponse.json(data?.map(item => item.question).filter(Boolean) || []);
    }

    if (type === 'topics') {
      const { data, error } = await supabase
        .from('user_saved_items')
        .select('topic:topics(*)')
        .eq('user_id', user.id)
        .not('topic_id', 'is', null);

      if (error) throw error;
      return NextResponse.json(data?.map(item => item.topic).filter(Boolean) || []);
    }

    return NextResponse.json({ error: 'Invalid type specified' }, { status: 400 });

  } catch (e: unknown) {
    console.error(`A critical error occurred in GET /api/save?type=${new URL(request.url).searchParams.get('type')}:`, e);
    return NextResponse.json({ error: "An internal server error occurred" }, { status: 500 });
  }
}

// POST handler to save a question or a topic
export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });

  const { questionId, topicId } = await request.json();

  if (!questionId && !topicId) {
    return NextResponse.json({ error: 'questionId or topicId is required' }, { status: 400 });
  }

  const itemToSave = {
    user_id: user.id,
    question_id: questionId || null,
    topic_id: topicId || null,
  };

  const { error } = await supabase.from('user_saved_items').insert(itemToSave);

  if (error) {
    // Handle potential unique constraint violation gracefully
    if (error.code === '23505') {
        return NextResponse.json({ message: 'Item already saved' });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ message: 'Saved' });
}

// DELETE handler to unsave a question or a topic
export async function DELETE(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });

  const { questionId, topicId } = await request.json();

  if (!questionId && !topicId) {
    return NextResponse.json({ error: 'questionId or topicId is required' }, { status: 400 });
  }

  let query = supabase.from('user_saved_items').delete().eq('user_id', user.id);

  if (questionId) {
    query = query.eq('question_id', questionId);
  } else if (topicId) {
    query = query.eq('topic_id', topicId);
  }

  const { error } = await query;

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ message: 'Unsaved' });
}