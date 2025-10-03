// src/app/learn/[topicId]/page.tsx (Corrected Layout)
import { createServer } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import LearnPageClient from '../LearnPageClient'; // The main layout with the sidebar
import TopicPageClient from '../TopicPageClient'; // The component that displays topic content

export default async function TopicPage({ params }: { params: { topicId: string } }) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return notFound();
  }

  // All the data fetching logic remains exactly the same...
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

  const { data: assignmentQuestions } = await supabase.from('questions').select('*').eq('topic_id', params.topicId);
  const { data: testQuestions } = await supabase.rpc('get_test_questions', { p_topic_id: params.topicId, p_test_type: 'basic' });
  const { data: topicProgress } = await supabase.from('user_topic_progress').select('*').eq('user_id', user.id).eq('topic_id', params.topicId).single();

  // --- THIS IS THE FIX ---
  // We wrap the TopicPageClient (the content) inside the LearnPageClient (the layout).
  return (
    <LearnPageClient>
      <TopicPageClient
          topic={topic}
          contentBlocks={contentBlocks ?? []}
          assignmentQuestions={assignmentQuestions ?? []}
          testQuestions={testQuestions ?? []}
          topicProgress={topicProgress}
          previousTopic={previousTopic}
          nextTopic={nextTopic}
      />
    </LearnPageClient>
  );
}