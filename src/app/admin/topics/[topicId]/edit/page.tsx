// src/app/admin/topics/[topicId]/edit/page.tsx
import { createServer } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditTopicForm from "@/components/admin/EditTopicForm";

export const dynamic = 'force-dynamic';

export default async function EditTopicPage({ params }: { params: { topicId: string } }) {
  const supabase = await createServer();

  // Fetch the topic details
  const { data: topic } = await supabase
    .from('topics')
    .select('*')
    .eq('id', params.topicId)
    .single();

  if (!topic) {
    notFound();
  }

  // Fetch the content blocks for this topic
  const { data: contentBlocks } = await supabase
    .from('content_blocks')
    .select('*')
    .eq('topic_id', params.topicId)
    .order('order_number', { ascending: true });

  return (
    <main className="container mx-auto p-6 lg:p-10">
      <EditTopicForm
        topic={topic}
        initialContentBlocks={contentBlocks || []}
      />
    </main>
  );
}