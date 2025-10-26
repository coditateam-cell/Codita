// src/app/api/progress/mark-complete/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { topicId } = await request.json();
  if (!topicId) {
    return NextResponse.json({ error: 'Topic ID is required' }, { status: 400 });
  }

  try {
    // Check if the topic is actually configured for manual completion
    const { data: topicData, error: topicError } = await supabase
      .from('topics')
      .select('mark_complete')
      .eq('id', topicId)
      .single();

    if (topicError || !topicData) {
      return NextResponse.json({ error: 'Topic not found or error fetching topic data.' }, { status: 404 });
    }

    if (!topicData.mark_complete) {
      return NextResponse.json({ error: 'This topic cannot be marked complete manually.' }, { status: 403 });
    }

    // Check if user has already completed this topic
     const { data: currentProgress, error: progressCheckError } = await supabase
        .from('user_topic_progress')
        .select('level')
        .eq('user_id', user.id)
        .eq('topic_id', topicId)
        .single();

     if (progressCheckError && progressCheckError.code !== 'PGRST116') { // Ignore 'No rows found' error
       throw progressCheckError;
     }

     if (currentProgress && (currentProgress.level === 'completed' || currentProgress.level === 'advanced_completed')) {
        return NextResponse.json({ message: 'Topic already completed.' }); // Prevent re-completion
     }

    // Use Promise.all for concurrent updates
    const [progressResult, roadmapResult] = await Promise.all([
      // Upsert progress: Set level to 'completed' and assignment as true
      supabase.from('user_topic_progress').upsert(
        {
          user_id: user.id,
          topic_id: topicId,
          level: 'completed',
          assignment_completed: true, // Mark assignment complete as well
        },
        { onConflict: 'user_id, topic_id' }
      ),
      // Update roadmap status
      supabase
        .from('user_roadmap_topics')
        .update({ status: 'completed' })
        .eq('user_id', user.id)
        .eq('topic_id', topicId),
       // Award XP for manual completion (e.g., 5 XP)
       supabase.rpc('award_xp', {
           p_user_id: user.id,
           p_amount: 5, // Or any amount you deem appropriate
           p_description: `Manually completed topic: ${topicId}`
       })
    ]);

    if (progressResult.error) throw progressResult.error;
    if (roadmapResult.error) throw roadmapResult.error;
    // Note: award_xp RPC might have its own error handling/return value

    // Revalidate relevant paths
    revalidatePath('/(app)/(dashboard)', 'layout'); // Revalidate dashboard layout
    revalidatePath(`/learn/${topicId}`); // Revalidate the specific topic page

    return NextResponse.json({ message: 'Topic marked as complete successfully!' });

  } catch (error: unknown) {
    console.error('Error marking topic complete:', error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: `Failed to mark complete: ${message}` }, { status: 500 });
  }
}