// src/app/api/admin/questions/[questionId]/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Function to handle PUT (Update)
export async function PUT(
  request: Request,
  { params }: { params: { questionId: string } }
) {
  const supabase = await createServer();
  // ... (Add admin role check here for security)

  const questionData = await request.json();
  const { questionId } = params;

  const { data, error } = await supabase
    .from('questions')
    .update(questionData)
    .eq('id', questionId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// Function to handle DELETE
export async function DELETE(
  request: Request,
  { params }: { params: { questionId: string } }
) {
    // ... (Build the delete logic similar to the PUT function)
    return NextResponse.json({ message: 'Deleted' });
}