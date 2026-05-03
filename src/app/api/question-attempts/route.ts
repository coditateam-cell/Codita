// src/app/api/question-attempts/route.ts (Upgraded to be Scoped)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET handler to fetch all of a user's attempts *for the active course*
export async function GET() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // --- START MODIFICATION ---

  // 1. Get all topic IDs from the user's active roadmap
  const { data: roadmapTopics, error: roadmapError } = await supabase
    .from('user_roadmap_topics')
    .select('topic_id')
    .eq('user_id', user.id);

  if (roadmapError) {
    console.error('Error fetching user roadmap:', roadmapError);
    return NextResponse.json({ error: 'Failed to fetch roadmap' }, { status: 500 });
  }

  const activeTopicIds = roadmapTopics.map(t => t.topic_id);

  if (activeTopicIds.length === 0) {
    return NextResponse.json([]); // Return empty array if no roadmap
  }

  // 2. Fetch only attempts for questions that belong to those topics
  // We must join with the questions table to find out the topic_id
  const { data, error } = await supabase
    .from('user_question_attempts')
    .select(`
      question_id,
      is_correct,
      questions ( topic_id )
    `)
    .eq('user_id', user.id)
    .in('questions.topic_id', activeTopicIds); // <-- This is the new filter

  // --- END MODIFICATION ---

  if (error) {
    console.error('Error fetching scoped question attempts:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // We don't need to return the nested questions object, just the flat list
  const flatData = data.map(item => ({
    question_id: item.question_id,
    is_correct: item.is_correct
  }));

  return NextResponse.json(flatData);
}

// POST handler to save a new attempt (This was already correct)
export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { questionId, isCorrect } = await request.json();

  if (!questionId || isCorrect === undefined) {
    return NextResponse.json({ error: 'questionId and isCorrect are required' }, { status: 400 });
  }

  // Use upsert to either insert a new attempt or update an existing one
  const { error } = await supabase
    .from('user_question_attempts')
    .upsert(
      { user_id: user.id, question_id: questionId, is_correct: isCorrect },
      { onConflict: 'user_id, question_id' }
    );
  
  if (error) {
    console.error("Error saving question attempt:", error);
    return NextResponse.json({ error: "Failed to save attempt" }, { status: 500 });
  }

  return NextResponse.json({ message: 'Attempt saved' });
}