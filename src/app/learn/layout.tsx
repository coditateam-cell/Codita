// src/app/learn/layout.tsx (Corrected)
import { createServer } from '@/lib/supabase/server';
import TopicSidebar from '@/components/learn/TopicSidebar';

export default async function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServer();

  // Fetch all topics
  const { data: topics } = await supabase
    .from('topics')
    .select('*')
    .order('order_number', { ascending: true });

  // Fetch user progress
  const { data: { user } } = await supabase.auth.getUser();
  const { data: userProgress } = user 
    ? await supabase.from('user_topic_progress').select('topic_id, level').eq('user_id', user.id) 
    : { data: [] };

  return (
    <div className="flex flex-1">
      <TopicSidebar topics={topics ?? []} userProgress={userProgress ?? []} />
      <main className="flex-1 p-6 lg:p-8 bg-white">
        {children}
      </main>
    </div>
  );
}