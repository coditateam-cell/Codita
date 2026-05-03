// src/app/api/progress/mark-complete/route.ts (Upgraded for Phase 2 XP)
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
    // --- START OF PHASE 2 FIX ---
    // We need to know which course this XP belongs to
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('active_course_id')
      .eq('id', user.id)
      .single();

    if (profileError || !profile?.active_course_id) {
      return NextResponse.json({ error: 'Active course not found for user.' }, { status: 404 });
    }
    const activeCourseId = profile.active_course_id;
    // --- END OF PHASE 2 FIX ---

    const { data: topicData, error: topicError } = await supabase
      .from('topics')
      .select('mark_complete, title') // Get title for description
      .eq('id', topicId)
      .single();

    if (topicError || !topicData) {
      return NextResponse.json({ error: 'Topic not found or error fetching topic data.' }, { status: 404 });
    }

    if (!topicData.mark_complete) {
      return NextResponse.json({ error: 'This topic cannot be marked complete manually.' }, { status: 403 });
    }

     const { data: currentProgress, error: progressCheckError } = await supabase
        .from('user_topic_progress')
        .select('level')
        .eq('user_id', user.id)
        .eq('topic_id', topicId)
        .single();

     if (progressCheckError && progressCheckError.code !== 'PGRST116') {
       throw progressCheckError;
     }

     if (currentProgress && (currentProgress.level === 'completed' || currentProgress.level === 'advanced_completed')) {
        return NextResponse.json({ message: 'Topic already completed.' });
     }

    const [progressResult, roadmapResult] = await Promise.all([
      supabase.from('user_topic_progress').upsert(
        {
          user_id: user.id,
          topic_id: topicId,
          level: 'completed',
          assignment_completed: true,
        },
        { onConflict: 'user_id, topic_id' }
      ),
      supabase
        .from('user_roadmap_topics')
        .update({ status: 'completed' })
        .eq('user_id', user.id)
        .eq('topic_id', topicId),
       
       // --- START OF PHASE 2 FIX ---
       // Call the NEW course-aware function
       supabase.rpc('award_course_xp', {
           p_user_id: user.id,
           p_path_id: activeCourseId, // Pass the active course ID
           p_amount: 5, // Or your chosen amount
           p_description: `Completed topic: ${topicData.title || topicId}`
       })
       // --- END OF PHASE 2 FIX ---
    ]);

    if (progressResult.error) throw progressResult.error;
    if (roadmapResult.error) throw roadmapResult.error;

    revalidatePath('/(app)/(dashboard)', 'layout');
    revalidatePath(`/learn/${topicId}`);

    return NextResponse.json({ message: 'Topic marked as complete successfully!' });

  } catch (error: unknown) {
    console.error('Error marking topic complete:', error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: `Failed to mark complete: ${message}` }, { status: 500 });
  }
}