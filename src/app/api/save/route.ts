// src/app/api/save/route.ts (Upgraded for Phase 2 Scoping)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET handler to fetch saved questions OR topics (Scoped to Active Course)
export async function GET(request: Request) {
  const supabase = await createServer();
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'questions';

    // --- START OF PHASE 2 FIX ---
    // 1. Get the list of Topic IDs for the user's ACTIVE course only.
    // This ensures we don't show saved items from other courses.
    const { data: roadmapData, error: roadmapError } = await supabase
        .from('user_roadmap_topics')
        .select('topic_id')
        .eq('user_id', user.id);

    if (roadmapError) throw roadmapError;

    // Create a simple array of allowed topic IDs
    const activeTopicIds = roadmapData.map(r => r.topic_id);
    
    // If the roadmap is empty (new user), return empty array immediately
    if (activeTopicIds.length === 0) {
        return NextResponse.json([]);
    }
    // --- END OF PHASE 2 FIX ---

    if (type === 'questions') {
      const { data, error } = await supabase
        .from('user_saved_items')
        // We use !inner to force an INNER JOIN. 
        // This ensures we ONLY get saved items where the question belongs to an active topic.
        .select('question:questions!inner(*, topic:topics(title))')
        .eq('user_id', user.id)
        .in('question.topic_id', activeTopicIds) // <-- The Magic Filter
        .not('question_id', 'is', null);
      
      if (error) throw error;
      return NextResponse.json(data?.map(item => item.question).filter(Boolean) || []);
    }

    if (type === 'topics') {
      const { data, error } = await supabase
        .from('user_saved_items')
        .select('topic:topics(*)')
        .eq('user_id', user.id)
        .in('topic_id', activeTopicIds) // <-- Direct filter on the saved item's topic_id
        .not('topic_id', 'is', null);

      if (error) throw error;
      return NextResponse.json(data?.map(item => item.topic).filter(Boolean) || []);
    }

    return NextResponse.json({ error: 'Invalid type specified' }, { status: 400 });

  } catch (e: unknown) {
    console.error(`Error in GET /api/save:`, e);
    return NextResponse.json({ error: "An internal server error occurred" }, { status: 500 });
  }
}

// POST handler (Unchanged - Logic is fine)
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
    if (error.code === '23505') {
        return NextResponse.json({ message: 'Item already saved' });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ message: 'Saved' });
}

// DELETE handler (Unchanged - Logic is fine)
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