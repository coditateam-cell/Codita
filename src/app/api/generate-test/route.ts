// src/app/api/generate-test/route.ts (Upgraded for Phase 2 Security)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { questionCount, topicIds, difficulties, questionType } = await request.json();

  if (!questionCount || !topicIds || !difficulties) {
    return NextResponse.json({ error: 'Missing required filter parameters.' }, { status: 400 });
  }

  // --- START PHASE 2 SECURITY FIX ---

  // 1. Get the user's *actual* list of topic IDs from their active roadmap.
  // This is the "source of truth".
  const { data: roadmapTopics, error: roadmapError } = await supabase
    .from('user_roadmap_topics')
    .select('topic_id')
    .eq('user_id', user.id);

  if (roadmapError) {
    console.error('Error fetching user roadmap:', roadmapError);
    return NextResponse.json({ error: 'Failed to fetch user roadmap' }, { status: 500 });
  }

  const allowedTopicIds = new Set(roadmapTopics.map(t => t.topic_id));

  // 2. Filter the "topicIds" from the request against the "allowedTopicIds".
  // This ensures the user can't request topics they don't have access to.
  const safeTopicIds = (topicIds as string[]).filter(id => allowedTopicIds.has(id));

  if (safeTopicIds.length === 0) {
    // The user requested topics, but none of them are in their active course.
    console.warn(`User ${user.id} requested test for invalid topics.`);
    return NextResponse.json({ error: 'You can only generate tests for topics in your active course.' }, { status: 403 });
  }
  
  // 3. Call the RPC function with the *safe* list of topic IDs.
  const { data, error } = await supabase.rpc('get_random_questions', {
    topic_ids: safeTopicIds, // <-- Pass the validated list
    difficulties: difficulties,
    question_type_filter: questionType,
    limit_count: questionCount,
  });
  // --- END PHASE 2 SECURITY FIX ---

  if (error) {
    console.error('Error calling get_random_questions RPC:', error);
    return NextResponse.json({ error: 'Failed to generate test from database function.' }, { status: 500 });
  }

  return NextResponse.json(data);
}