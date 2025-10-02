// src/app/api/admin/topics/[topicId]/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(
  request: Request,
  { params }: { params: { topicId: string } }
) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  // Role check
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (profile?.role !== 'admin') {
    return new Response('Unauthorized', { status: 401 });
  }

  const { title, category, order_number } = await request.json();
  const { topicId } = params;

  const { error } = await supabase
    .from('topics')
    .update({ title, category, order_number })
    .eq('id', topicId);

  if (error) {
    console.error('Error updating topic:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Topic updated successfully' });
}