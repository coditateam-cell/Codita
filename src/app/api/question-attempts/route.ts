// src/app/api/question-attempts/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET handler to fetch all of a user's attempts
export async function GET() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('user_question_attempts')
    .select('question_id, is_correct')
    .eq('user_id', user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST handler to save a new attempt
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

  // Use upsert to either insert a new attempt or update an existing one (e.g., if they get it right later)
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