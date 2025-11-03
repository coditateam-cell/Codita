// src/app/api/topics/route.ts (Upgraded to be Scoped)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 1. Get all topic IDs from the user's active roadmap
  const { data: roadmapTopics, error: roadmapError } = await supabase
    .from('user_roadmap_topics')
    .select('topic_id')
    .eq('user_id', user.id);

  if (roadmapError) {
    console.error('Error fetching user roadmap topics:', roadmapError);
    return NextResponse.json({ error: 'Failed to fetch topics' }, { status: 500 });
  }

  const topicIds = roadmapTopics.map(t => t.topic_id);

  if (topicIds.length === 0) {
    return NextResponse.json([]);
  }

  // 2. Fetch the details for only those topics
  const { data: topics, error } = await supabase
    .from('topics')
    .select('id, title')
    .in('id', topicIds);

  if (error) {
    console.error('Error fetching scoped topics:', error);
    return NextResponse.json({ error: 'Failed to fetch topics' }, { status: 500 });
  }

  return NextResponse.json(topics);
}