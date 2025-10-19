// src/app/api/schedule-roadmap/route.ts (Corrected)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

const daysBetween = (startDate: Date, endDate: Date): number => {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round(Math.abs((startDate.getTime() - endDate.getTime()) / oneDay)) + 1;
};

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { startDate, endDate } = await request.json();
  const courseStartDate = new Date(startDate);
  const courseEndDate = new Date(endDate);

  if (!startDate || !endDate || courseEndDate < courseStartDate) {
    return NextResponse.json({ error: 'Invalid date range provided.' }, { status: 400 });
  }

  try {
    const { data: roadmapTopics, error: roadmapError } = await supabase
      .from('user_roadmap_topics')
      .select('id, status')
      .eq('user_id', user.id)
      .filter('status', 'in', '("not_started","in_progress")')
      .order('sequence', { ascending: true });

    if (roadmapError) throw roadmapError;

    if (!roadmapTopics || roadmapTopics.length === 0) {
      await supabase.from('profiles').update({ course_start_date: startDate, course_end_date: endDate }).eq('id', user.id);
      revalidatePath('/daily-goal');
      return NextResponse.json({ message: 'Roadmap schedule saved!' });
    }

    const totalDays = daysBetween(courseStartDate, courseEndDate);
    const topicsToSchedule = roadmapTopics.length;
    const topicsPerDay = Math.max(1, Math.ceil(topicsToSchedule / totalDays));
    
    let currentDay = 0;
    
    // Perform updates in a loop. This is safer than a bulk upsert.
    for (let i = 0; i < topicsToSchedule; i++) {
        const scheduleDate = new Date(courseStartDate);
        scheduleDate.setDate(scheduleDate.getDate() + currentDay);

        const { error: updateError } = await supabase
            .from('user_roadmap_topics')
            .update({ scheduled_for: scheduleDate.toISOString().split('T')[0] })
            .eq('id', roadmapTopics[i].id);

        if (updateError) throw updateError; // Stop if any update fails

        if ((i + 1) % topicsPerDay === 0) {
            currentDay++;
        }
    }
    
    const { error: profileError } = await supabase
        .from('profiles')
        .update({ course_start_date: startDate, course_end_date: endDate })
        .eq('id', user.id);

    if (profileError) throw profileError;

    revalidatePath('/daily-goal');
    revalidatePath('/roadmap');

    return NextResponse.json({ message: 'Roadmap schedule saved successfully!' });

  } catch (error: unknown) {
    console.error('Error scheduling roadmap:', error);
    return NextResponse.json({ error: (error instanceof Error ? error.message : String(error)) || 'An unknown error occurred' }, { status: 500 });
  }
}