// src/app/api/admin/topics/[topicId]/route.ts (Corrected)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Define the type for the params promise
type RouteParams = { params: Promise<{ topicId: string }> };

export async function POST(
  request: Request,
  { params }: RouteParams
) {
  // Await the params to safely get the topicId
  const { topicId } = await params;
  
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  // Role check
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (profile?.role !== 'admin') {
    return new Response('Unauthorized', { status: 401 });
  }

  const { title, category, order_number, has_assignment, has_test } = await request.json();

  const { error } = await supabase
    .from('topics')
    .update({ title, category, order_number, has_assignment, has_test })
    .eq('id', topicId);

  if (error) {
    console.error('Error updating topic:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Topic updated successfully' });
}