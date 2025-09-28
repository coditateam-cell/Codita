// src/app/learn/[topicId]/page.tsx (Updated)
import { createServer } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import ContentBlockRenderer from '@/components/learn/ContentBlockRenderer';
import TopicActions from '@/components/learn/TopicActions';

export default async function TopicPage({ params }: { params: { topicId: string } }) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  // ... (fetching for topic, contentBlocks, and assignment questions remains the same)
  const { data: topic } = await supabase.from('topics').select('title').eq('id', params.topicId).single();
  if (!topic) { notFound(); }
  const { data: contentBlocks } = await supabase.from('content_blocks').select('*').eq('topic_id', params.topicId).order('order_number');
  const { data: assignmentQuestions } = await supabase.from('questions').select('*').eq('topic_id', params.topicId);
  const { data: topicProgress } = user ? await supabase.from('user_topic_progress').select('*').eq('user_id', user.id).eq('topic_id', params.topicId).single() : { data: null };

  // --- NEW: Fetch questions for the 'basic' test ---
  const { data: testQuestions } = await supabase
    .rpc('get_test_questions', { p_topic_id: params.topicId, p_test_type: 'basic' });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">{topic.title}</h1>
      <div className="prose max-w-none">
        {contentBlocks?.map((block) => (
          <ContentBlockRenderer key={block.id} block={block} />
        ))}
      </div>
      
      <TopicActions 
        topicId={params.topicId} 
        assignmentQuestions={assignmentQuestions ?? []}
        testQuestions={testQuestions ?? []}
        topicProgress={topicProgress} 
      />
    </div>
  );
}