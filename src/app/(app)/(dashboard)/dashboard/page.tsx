// src/app/(app)/(dashboard)/dashboard/page.tsx (Upgraded & Fixed)
import { createServer } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import DashboardClientPage from '@/components/dashboard/DashboardClientPage';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

type Topic = { id: string; title: string; status: string };
type RoadmapItem = {
  sequence: number;
  status: string;
  scheduled_for: string;
  topics: { id: string; title: string } | null;
};

// --- TYPESCRIPT FIX: Define the shape of the nested foreign table ---
type CareerPathTitle = {
  title: string;
};
// --- END OF FIX ---

export default async function DashboardPage() {
  const supabase = await createServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return redirect('/login');
  }

  // This RPC call is correct
  await supabase.rpc('update_daily_progress_and_streak', { p_user_id: user.id });

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('full_name, username, current_streak, active_course_id')
    .eq('id', user.id)
    .single();

  if (profileError) {
    console.error('Error fetching profile:', profileError);
    return <p>Error loading your profile.</p>;
  }

  if (!profile?.username) {
    redirect('/complete-profile');
  }

  if (!profile?.active_course_id) {
    redirect('/courses');
  }

  // --- START OF NEW PHASE 2 DATA FETCH ---
  const { data: enrollmentData, error: enrollmentError } = await supabase
    .from('user_enrollments')
    .select(
      `
      path_xp,
      career_paths ( title )
    `
    )
    .eq('user_id', user.id)
    .eq('path_id', profile.active_course_id)
    .single();

  if (enrollmentError || !enrollmentData) {
    console.error('Error fetching active enrollment data:', enrollmentError);
    redirect('/courses');
  }

  const courseXP = enrollmentData.path_xp;

  // --- START OF TYPESCRIPT FIX ---
  // Supabase returns nested foreign tables as an array.
  // We must handle this by checking if it's an array and taking the first element.

  const careerPathData = enrollmentData.career_paths as CareerPathTitle[] | CareerPathTitle | null;
  let activeCourseTitle = 'Your Course'; // Default title

  if (Array.isArray(careerPathData) && careerPathData.length > 0) {
    activeCourseTitle = careerPathData[0].title;
  } else if (careerPathData && !Array.isArray(careerPathData)) {
    // Handle the (less likely) case where it's a single object
    activeCourseTitle = careerPathData.title;
  }
  // --- END OF TYPESCRIPT FIX ---
  // --- END OF NEW PHASE 2 DATA FETCH ---

  const { data: rawRoadmapData, error: roadmapError } = await supabase
    .from('user_roadmap_topics')
    .select('sequence, status, scheduled_for, topics(id, title)')
    .eq('user_id', user.id)
    .order('sequence', { ascending: true });

  if (roadmapError) {
    console.error('Error fetching dashboard data:', roadmapError);
    return <p>Error loading dashboard.</p>;
  }

  const roadmap: RoadmapItem[] = (rawRoadmapData || []).map((item) => {
    const topicData = item.topics;
    const topic = Array.isArray(topicData) ? topicData[0] : topicData;
    return {
      ...item,
      topics: topic || null,
    };
  });

  // This logic from your original file is correct
  const activeRoadmapTopicIds = roadmap.map((item) => item.topics?.id).filter(Boolean) as string[];
  const totalTopics = activeRoadmapTopicIds.length;

  const { count: completedTopicsCount, error: completedError } = await supabase
    .from('user_topic_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .in('topic_id', activeRoadmapTopicIds)
    .not('level', 'is', null);

  if (completedError) {
    console.error('Error fetching completed topics count:', completedError);
    return <p>Error loading dashboard stats.</p>;
  }

  const completedTopics = completedTopicsCount ?? 0;

  // --- This logic is also from your original file and is correct ---
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayString = yesterday.toISOString().split('T')[0];

  const todaysTopics = roadmap
    .filter((item) => item.scheduled_for === today && item.topics)
    .map((item) => ({ ...item.topics!, status: item.status })) as Topic[];

  const unfinishedYesterdayTopics = roadmap
    .filter((item) => item.scheduled_for === yesterdayString && item.status !== 'completed' && item.topics)
    .map((item) => ({ ...item.topics!, status: item.status })) as Topic[];

  const todaysGoalTopics = [...unfinishedYesterdayTopics, ...todaysTopics];

  const firstUncompleted = roadmap.find((item) => item.status !== 'completed');

  // --- LOGIC FIX: Restored your original "nextTopic" logic ---
  // This finds the topic *after* the first uncompleted one.
  const nextRoadmapItem = roadmap.find(item => item.sequence === (firstUncompleted?.sequence || 0) + 1);

  const nextTopic: Topic | null =
    nextRoadmapItem && nextRoadmapItem.topics
      ? {
          id: nextRoadmapItem.topics.id,
          title: nextRoadmapItem.topics.title,
          status: nextRoadmapItem.status,
        }
      : null;

  // This is correct: lastVisitedTopicId is the *first uncompleted* topic
  const lastVisitedTopicId = firstUncompleted?.topics?.id;
  // --- END OF LOGIC FIX ---

  return (
    <DashboardClientPage
      userName={profile.full_name || profile.username}
      // --- NEW PHASE 2 PROPS ---
      activeCourseTitle={activeCourseTitle}
      courseXP={courseXP}
      // --- END OF NEW PROPS ---
      topicsCompleted={completedTopics}
      totalTopics={totalTopics}
      todaysGoal={todaysGoalTopics}
      streak={profile.current_streak ?? 0}
      nextTopic={nextTopic}
      lastVisitedTopicId={lastVisitedTopicId}
    />
  );
}