// src/app/api/admin/test-questions/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// POST - Add a question to a test
export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  
  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { test_id, question_id } = await request.json();

  const { data, error } = await supabase
    .from('test_questions')
    .insert({ test_id, question_id })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// DELETE - Remove a question from a test
export async function DELETE(request: Request) {
    const supabase = await createServer();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();

    if (profile?.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    const { test_id, question_id } = await request.json();

    const { error } = await supabase
        .from('test_questions')
        .delete()
        .match({ test_id, question_id });

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Question removed' });
}