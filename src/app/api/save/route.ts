// src/app/api/save/route.ts (Corrected)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// We REMOVED the "const supabase = createServer()" line from here.

// GET handler to fetch all saved questions
export async function GET() {
  const supabase = await createServer(); // Create client INSIDE the request handler
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('user_saved_items')
      .select('question:questions(*, topic:topics(title))')
      .eq('user_id', user.id);
    
    if (error) {
      console.error("Error fetching saved items:", error);
      return NextResponse.json({ error: "Failed to fetch saved items" }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json([]);
    }
    
    return NextResponse.json(data.map(item => item.question).filter(Boolean));

  } catch (e: any) {
    console.error("A critical error occurred in GET /api/save:", e);
    return NextResponse.json({ error: "An internal server error occurred" }, { status: 500 });
  }
}

// POST handler to save a question
export async function POST(request: Request) {
  const supabase = await createServer(); // Create client INSIDE the request handler
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });

  const { questionId } = await request.json();
  const { error } = await supabase.from('user_saved_items').insert({
    user_id: user.id,
    question_id: questionId,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ message: 'Saved' });
}

// DELETE handler to unsave a question
export async function DELETE(request: Request) {
  const supabase = await createServer(); // Create client INSIDE the request handler
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });

  const { questionId } = await request.json();
  const { error } = await supabase
    .from('user_saved_items')
    .delete()
    .match({ user_id: user.id, question_id: questionId });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ message: 'Unsaved' });
}