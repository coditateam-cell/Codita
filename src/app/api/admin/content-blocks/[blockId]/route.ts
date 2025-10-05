// src/app/api/admin/content-blocks/[blockId]/route.ts (Corrected)

import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Note the change in the type for `params`
type RouteParams = { params: Promise<{ blockId: string }> };

// Function to handle PUT request (Update)
export async function PUT(request: Request, { params }: RouteParams) {
  // Await params to safely access blockId
  const { blockId } = await params;
  
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  
  if (profile?.role !== 'admin') {
    return new Response('Unauthorized', { status: 401 });
  }

  const { block_data } = await request.json();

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
export async function DELETE(request: Request, { params }: RouteParams) {
  // Await params to safely access blockId
  const { blockId } = await params;

  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  
  if (profile?.role !== 'admin') {
    return new Response('Unauthorized', { status: 401 });
  }

  const { error } = await supabase
    .from('content_blocks')
    .delete()
    .eq('id', blockId);
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Block deleted successfully' });
}