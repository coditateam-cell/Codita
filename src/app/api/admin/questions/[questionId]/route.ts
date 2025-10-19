// src/app/api/admin/questions/[questionId]/route.ts (Corrected & Completed)
import { createServer } from '@/lib/supabase/server';
import { NextResponse, NextRequest } from 'next/server'; // FIX: Import NextRequest

// Define the expected context type, including the Promise for params
type RouteContext = {
  params: Promise<{ questionId: string }>; // Match the validator's expectation
};

// FIX: Update function signature to match Next.js App Router API type
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ questionId: string }> }
) {
  const { questionId } = await context.params; // ✅ await the Promise

  console.log(`[API] PUT request for questionId: ${questionId}`);
  const supabase = await createServer();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const questionData = await request.json();

  const { data, error } = await supabase
    .from('questions')
    .update(questionData)
    .eq('id', questionId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data);
}

// FIX: Update function signature to match Next.js App Router API type
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ questionId: string }> } // must match the route param name
) {
  const { questionId } = await context.params; // ✅ await the Promise

  const supabase = await createServer();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { error } = await supabase
    .from('questions')
    .delete()
    .eq('id', questionId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ message: 'Question deleted successfully' });
}