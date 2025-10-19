// src/app/api/notes/[topicId]/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse, NextRequest } from 'next/server';

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ topicId: string }> }
) {
  const { topicId } = await context.params; // ✅ await the Promise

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
    .from('notes')
    .delete()
    .eq('topic_id', topicId); // adjust column name to your schema

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ message: 'Note deleted successfully' });
}
