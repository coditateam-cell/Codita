// src/app/api/questions/route.ts (Upgraded to be Scoped)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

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

  const topicIds = roadmapTopics.map(t => t.topic_id);

  if (topicIds.length === 0) {
    return NextResponse.json([]); // Return empty array if no roadmap
  }

  // 2. Fetch only questions that belong to those topics
  const { data: questions, error } = await supabase
    .from('questions')
    .select(`
      id,
      question_text,
      question_type,
      difficulty,
      options,
      correct_answer,
      explanation,
      code_stub,
      topic:topics (id, title)
    `)
    .in('topic_id', topicIds); // <-- This is the new filter

  // --- END MODIFICATION ---

  if (error) {
    console.error('Error fetching scoped questions:', error);
    return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 });
  }

  return NextResponse.json(questions);
}