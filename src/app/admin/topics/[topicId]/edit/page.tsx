// src/app/admin/topics/[topicId]/edit/page.tsx (Corrected)
import { createServer } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditTopicForm from "@/components/admin/EditTopicForm";
import { Toaster } from "@/components/ui/sonner";

export const dynamic = 'force-dynamic';

// Note: The props for params is now a Promise
export default async function EditTopicPage({ params }: { params: Promise<{ topicId: string }> }) {
  // Await the params to get the topicId
  const { topicId } = await params;
  const supabase = await createServer();

  const { data: topic } = await supabase
    .from('topics')
    .select('*')
    .eq('id', topicId)
    .single();

  if (!topic) {
    notFound();
  }

  const { data: contentBlocks } = await supabase
    .from('content_blocks')
    .select('*')
    .eq('topic_id', topicId)
    .order('order_number', { ascending: true });

  return (
    <main className="container mx-auto p-6 lg:p-10">
        <Toaster richColors />
        <EditTopicForm
            topic={topic}
            initialContentBlocks={contentBlocks || []}
        />
    </main>
  );
}