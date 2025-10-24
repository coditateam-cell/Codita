// src/app/api/admin/topics/[topicId]/route.ts (Corrected)
import { createServer } from '@/lib/supabase/server';
import { NextResponse, NextRequest } from 'next/server';

type RouteParams = { params: { topicId: string } };

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ topicId: string }> } // Must match validator
) {
  const { topicId } = await context.params; // await the Promise
  
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (profile?.role !== 'admin') {
    return new Response('Unauthorized', { status: 401 });
  }

  const topicData = await request.json();

  // --- THIS IS THE FIX ---
  // We build the update object explicitly to ensure boolean 'false' is included.
  const dataToUpdate = {
    title: topicData.title,
    category: topicData.category,
    order_number: topicData.order_number,
    // Coerce to boolean to handle any incoming value, defaulting to 'false' if undefined.
    has_assignment: !!topicData.has_assignment,
    has_test: !!topicData.has_test,
    auto_complete: !!topicData.auto_complete,
  };
  // --- END OF FIX ---

  const { error } = await supabase
    .from('topics')
    .update(dataToUpdate) // Use the new, clean object
    .eq('id', topicId);

  if (error) {
    console.error('Error updating topic:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Topic updated successfully' });
}