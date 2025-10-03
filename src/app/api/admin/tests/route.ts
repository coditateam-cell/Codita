// src/app/api/admin/tests/route.ts (Corrected)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  console.log('[API] POST to /api/admin/tests initiated.');
  const supabase = await createServer();
  
  // Admin role check (keep this for security)
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { topic_id, test_type } = await request.json();
  
  // --- THIS IS THE FIX ---
  // We will now generate a title automatically.
  // First, get the topic's title.
  const { data: topicData } = await supabase.from('topics').select('title').eq('id', topic_id).single();
  const topicTitle = topicData?.title || 'Test';
  const generatedTitle = `${topicTitle} - ${test_type.charAt(0).toUpperCase() + test_type.slice(1)}`;
  // --- END OF FIX ---

  console.log(`[API LOG] Attempting to create test with title: "${generatedTitle}"`);

  const { data, error } = await supabase
    .from('tests')
    .insert({ 
      topic_id, 
      test_type,
      title: generatedTitle // Provide the generated title
    })
    .select()
    .single();

  if (error) {
    console.error('[API ERROR] Supabase insert failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log('[API SUCCESS] Created new test:', data);
  return NextResponse.json(data);
}