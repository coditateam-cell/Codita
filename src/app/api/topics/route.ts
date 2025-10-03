// src/app/api/topics/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createServer();
  
  const { data: topics, error } = await supabase
    .from('topics')
    .select('id, title')
    .order('order_number');

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch topics' }, { status: 500 });
  }

  return NextResponse.json(topics);
}