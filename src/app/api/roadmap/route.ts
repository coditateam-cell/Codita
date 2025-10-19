// app/api/roadmap/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { topicIds } = await request.json();
  if (!Array.isArray(topicIds)) {
    return NextResponse.json({ error: 'Topic IDs must be an array' }, { status: 400 });
  }

  try {
    // Step 1: Delete all existing roadmap entries for this user
    const { error: deleteError } = await supabase
      .from('user_roadmap_topics')
      .delete()
      .eq('user_id', user.id);

    if (deleteError) throw deleteError;

    // Step 2: If there are new topics to insert, prepare and insert them
    if (topicIds.length > 0) {
      const roadmapToInsert = topicIds.map((topicId, index) => ({
        user_id: user.id,
        topic_id: topicId,
        sequence: index + 1,
        status: 'not_started'
      }));

      const { error: insertError } = await supabase
        .from('user_roadmap_topics')
        .insert(roadmapToInsert);

      if (insertError) throw insertError;
    }

    // Revalidate the roadmap page cache
    revalidatePath('/roadmap');

    return NextResponse.json({ message: 'Roadmap saved successfully' });

  } catch (error: unknown) {
    console.error('Error saving roadmap:', error);
    return NextResponse.json({ error: (error instanceof Error ? error.message : String(error)) || 'An unknown error occurred' }, { status: 500 });
  }
}