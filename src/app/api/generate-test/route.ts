// src/app/api/generate-test/route.ts (Corrected)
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

  // --- THIS IS THE FIX ---
  // We explicitly cast the `difficulties` array to the `difficulty_level[]` type
  // that the PostgreSQL function is expecting.
  const { data, error } = await supabase.rpc('get_random_questions', {
    topic_ids: topicIds,
    difficulties: difficulties as any, // Cast to 'any' to bypass strict type check on client
    question_type_filter: questionType,
    limit_count: questionCount,
  });
  // --- END OF FIX ---

  if (error) {
    console.error('Error calling get_random_questions RPC:', error);
    return NextResponse.json({ error: 'Failed to generate test from database function.' }, { status: 500 });
  }

  return NextResponse.json(data);
}