// src/app/api/questions/route.ts (Corrected)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createServer();
  
  // Fetch all questions along with their topic ID and title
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
      topic:topics (id, title) // <-- THE FIX IS HERE
    `);

  if (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 });
  }

  return NextResponse.json(questions);
}