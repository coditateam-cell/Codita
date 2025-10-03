// src/app/learn/[topicId]/page.tsx (Corrected & Updated)
import { createServer } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import LearnPageClient from '../LearnPageClient';
import TopicPageClient from '../TopicPageClient';

// Helper function to get questions for a specific test type
async function getTestQuestions(supabase: any, topicId: string, testType: 'assignment' | 'basic') {
    const { data, error } = await supabase
        .from('tests')
        .select('test_questions(questions(*))')
        .eq('topic_id', topicId)
        .eq('test_type', testType)
        .single();

    if (error || !data) {
        return [];
    }
    
    return data.test_questions.map((item: any) => item.questions).filter(Boolean);
}

export default async function TopicPage({ params }: { params: { topicId: string } }) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    // This should ideally redirect to login, but for now, notFound is fine.
    notFound();
  }
    
  // --- All existing data fetching remains the same ---
  const { data: profile } = await supabase.from('profiles').select('learning_style').eq('id', user.id).single();
  const learningStyle = profile?.learning_style || 'step-by-step';

  const { data: roadmap } = await supabase
    .from('user_roadmap_topics')
    .select('sequence, topics(id, title)')
    .eq('user_id', user.id)
    .order('sequence');
    
  const currentTopicIndex = roadmap?.findIndex(item => (item.topics as any)?.id === params.topicId) ?? -1;

  const getTopicFromRoadmapItem = (item: any) => {
    if (!item || !item.topics) return null;
    return Array.isArray(item.topics) ? item.topics[0] : item.topics;
  }

  const previousTopic = currentTopicIndex > 0 ? getTopicFromRoadmapItem(roadmap?.[currentTopicIndex - 1]) : null;
  const nextTopic = roadmap && currentTopicIndex < roadmap.length - 1 ? getTopicFromRoadmapItem(roadmap[currentTopicIndex + 1]) : null;
  
  const { data: topic } = await supabase.from('topics').select('id, title').eq('id', params.topicId).single();
  if (!topic) { notFound(); }

  const { data: contentBlocks } = await supabase
    .from('content_blocks')
    .select('*')
    .eq('topic_id', params.topicId)
    .eq('learning_style', learningStyle)
    .order('order_number');
  
  const { data: topicProgress } = await supabase.from('user_topic_progress').select('*').eq('user_id', user.id).eq('topic_id', params.topicId).single();

  // --- NEW: Fetch assignment and basic test questions ---
  const assignmentQuestions = await getTestQuestions(supabase, params.topicId, 'assignment');
  const basicTestQuestions = await getTestQuestions(supabase, params.topicId, 'basic');
  // --- END OF NEW ---

  return (
    <LearnPageClient>
      <TopicPageClient
          topic={topic}
          contentBlocks={contentBlocks ?? []}
          assignmentQuestions={assignmentQuestions}
          testQuestions={basicTestQuestions} // Pass the new data
          topicProgress={topicProgress}
          previousTopic={previousTopic}
          nextTopic={nextTopic}
      />
    </LearnPageClient>
  );
}