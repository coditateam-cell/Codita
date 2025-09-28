// src/app/api/generate-test/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { questionCount } = await request.json();

  if (!questionCount) {
    return NextResponse.json({ error: 'Question count is required' }, { status: 400 });
  }

  // This is a simple version that grabs random questions.
  // In the future, you can add filters for topics or difficulty.
  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .limit(questionCount);

  if (error) {
    console.error('Error generating test:', error);
    return NextResponse.json({ error: 'Failed to generate test' }, { status: 500 });
  }

  return NextResponse.json(data);
}