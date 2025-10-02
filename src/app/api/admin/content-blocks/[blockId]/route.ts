// src/app/api/admin/content-blocks/[blockId]/route.ts

import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Function to handle PUT request (Update)
export async function PUT(
  request: Request,
  { params }: { params: { blockId: string } }
) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (profile?.role !== 'admin') {
    return new Response('Unauthorized', { status: 401 });
  }

  const { block_data } = await request.json();
  const { blockId } = params;

  const { data, error } = await supabase
    .from('content_blocks')
    .update({ block_data })
    .eq('id', blockId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

// Function to handle DELETE request
export async function DELETE(
  request: Request,
  { params }: { params: { blockId: string } }
) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (profile?.role !== 'admin') {
    return new Response('Unauthorized', { status: 401 });
  }

  const { blockId } = params;

  const { error } = await supabase
    .from('content_blocks')
    .delete()
    .eq('id', blockId);
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Block deleted successfully' });
}