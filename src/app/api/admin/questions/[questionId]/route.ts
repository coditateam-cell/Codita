// src/app/api/admin/questions/[questionId]/route.ts (Corrected & Completed)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Function to handle PUT (Update)
export async function PUT(
  request: Request,
  { params }: { params: { questionId: string } }
) {
  console.log(`[API] PUT request received for questionId: ${params.questionId}`);
  const supabase = await createServer();
  
  // 1. Check for user and admin role
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    console.error('[API] Unauthorized: No user session found.');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') {
    console.error(`[API] Forbidden: User ${user.id} is not an admin.`);
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // 2. Get and validate data
  const questionData = await request.json();
  console.log('[API] Received update data:', questionData);
  const { questionId } = params;
  if (!questionId) {
    console.error('[API] Bad Request: Question ID is missing.');
    return NextResponse.json({ error: 'Question ID is missing' }, { status: 400 });
  }

  // 3. Perform the update
  const { data, error } = await supabase
    .from('questions')
    .update(questionData)
    .eq('id', questionId)
    .select()
    .single();

  if (error) {
    console.error('[API] Supabase update error:', error);
    return NextResponse.json({ error: `Supabase error: ${error.message}` }, { status: 500 });
  }

  console.log('[API] Successfully updated question:', data);
  return NextResponse.json(data);
}

// Function to handle DELETE
export async function DELETE(
  request: Request,
  { params }: { params: { questionId: string } }
) {
  console.log(`[API] DELETE request received for questionId: ${params.questionId}`);
  const supabase = await createServer();

  // 1. Check for user and admin role
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    console.error('[API] Unauthorized: No user session found.');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') {
    console.error(`[API] Forbidden: User ${user.id} is not an admin.`);
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { questionId } = params;

  // 2. Perform the delete
  const { error } = await supabase
    .from('questions')
    .delete()
    .eq('id', questionId);
  
  if (error) {
    console.error('[API] Supabase delete error:', error);
    return NextResponse.json({ error: `Supabase error: ${error.message}` }, { status: 500 });
  }

  console.log(`[API] Successfully deleted question: ${questionId}`);
  return NextResponse.json({ message: 'Question deleted successfully' });
}