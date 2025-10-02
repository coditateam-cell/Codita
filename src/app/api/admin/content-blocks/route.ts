// src/app/api/admin/content-blocks/route.ts (Enhanced Logging)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (profile?.role !== 'admin') {
    return new Response('Unauthorized', { status: 401 });
  }

  const { topic_id, block_type, block_data, order_number, learning_style } = await request.json();
  
  console.log('[ADMIN API] Attempting to add block with data:', { topic_id, block_type, order_number, learning_style });

  const { data, error } = await supabase
    .from('content_blocks')
    .insert({ topic_id, block_type, block_data, order_number, learning_style })
    .select(); // Expect an array of inserted rows

  if (error) {
    console.error('[ADMIN API ERROR] Supabase insert failed:', error);
    return NextResponse.json({ error: `Database error: ${error.message}` }, { status: 500 });
  }

  if (!data || data.length === 0) {
    console.error('[ADMIN API ERROR] Insert succeeded but no data was returned from Supabase.');
    return NextResponse.json({ error: 'Insert succeeded but no data was returned.' }, { status: 500 });
  }

  console.log('[ADMIN API SUCCESS] Block created:', data[0]);
  return NextResponse.json(data[0]);
}