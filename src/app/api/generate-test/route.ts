// src/app/api/generate-test/route.ts (Upgraded)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 1. Get all filters from the request body
  const { questionCount, topicIds, difficulties, questionType } = await request.json();

  // 2. Validate the input
  if (!questionCount || !topicIds || !difficulties) {
    return NextResponse.json({ error: 'Missing required filter parameters.' }, { status: 400 });
  }

  // 3. Call the new database function
  const { data, error } = await supabase.rpc('get_random_questions', {
    topic_ids: topicIds,
    difficulties: difficulties,
    question_type_filter: questionType,
    limit_count: questionCount,
  });

  if (error) {
    console.error('Error calling get_random_questions RPC:', error);
    return NextResponse.json({ error: 'Failed to generate test from database function.' }, { status: 500 });
  }

  return NextResponse.json(data);
}