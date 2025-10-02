// src/app/learn/[topicId]/page.tsx (Updated)
import { createServer } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import ContentBlockRenderer from '@/components/learn/ContentBlockRenderer';
import TopicActions from '@/components/learn/TopicActions';

export default async function TopicPage({ params }: { params: { topicId: string } }) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  // --- NEW: Fetch user's profile to get their learning style ---
  const { data: profile } = user 
    ? await supabase.from('profiles').select('learning_style').eq('id', user.id).single() 
    : { data: null };
    
  const learningStyle = profile?.learning_style || 'step-by-step'; // Default to step-by-step

  // Fetch the topic details (remains the same)
  const { data: topic } = await supabase.from('topics').select('title').eq('id', params.topicId).single();
  if (!topic) { notFound(); }

  // --- UPDATED: Fetch only the content blocks for the user's learning style ---
  const { data: contentBlocks } = await supabase
    .from('content_blocks')
    .select('*')
    .eq('topic_id', params.topicId)
    .eq('learning_style', learningStyle) // Filter by style
    .order('order_number');

  // Fetching questions and progress remains the same...
  const { data: assignmentQuestions } = await supabase.from('questions').select('*').eq('topic_id', params.topicId);
  const { data: testQuestions } = await supabase.rpc('get_test_questions', { p_topic_id: params.topicId, p_test_type: 'basic' });
  const { data: topicProgress } = user ? await supabase.from('user_topic_progress').select('*').eq('user_id', user.id).eq('topic_id', params.topicId).single() : { data: null };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">{topic.title}</h1>
      <div className="prose dark:prose-invert max-w-none">
        {contentBlocks && contentBlocks.length > 0 ? (
            contentBlocks.map((block) => (
                <ContentBlockRenderer key={block.id} block={block} />
            ))
        ) : (
            <p className="text-muted-foreground">Content for this topic and your learning style is not available yet.</p>
        )}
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