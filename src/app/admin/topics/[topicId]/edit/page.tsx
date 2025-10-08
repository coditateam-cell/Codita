// src/app/admin/topics/[topicId]/edit/page.tsx (Corrected)
import { createServer } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import EditTopicFormLoader from "./EditTopicFormLoader"; // Import our new client component

export const dynamic = 'force-dynamic';

export default async function EditTopicPage({ params }: { params: Promise<{ topicId: string }> }) {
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
        {/* Render the client component loader and pass the data as props */}
        <EditTopicFormLoader
            topic={topic}
            initialContentBlocks={contentBlocks || []}
        />
    </main>
  );
}