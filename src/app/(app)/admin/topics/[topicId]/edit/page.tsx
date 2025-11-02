// src/app/(app)/admin/topics/[topicId]/edit/page.tsx
import { createServer } from "@/lib/supabase/server";
import EditTopicFormLoader from "./EditTopicFormLoader"; // Use the Loader
import { notFound } from "next/navigation";

// Fetch all data for the form: topic, blocks, AND languages
async function getPageData(topicId: string) {
  const supabase = await createServer();

  // 1. Fetch the topic
  const { data: topic } = await supabase
    .from("topics")
    .select("*")
    .eq("id", topicId)
    .single();

  // 2. Fetch the content blocks for that topic
  const { data: contentBlocks } = await supabase
    .from("content_blocks")
    .select("*")
    .eq("topic_id", topicId);

  // 3. Fetch dropdown data
  const { data: languages } = await supabase
    .from("languages")
    .select("id, name");

  return {
    topic,
    contentBlocks: contentBlocks || [],
    languages: languages || [],
  };
}

export default async function EditTopicPage({
  params,
}: {
  params: { topicId: string };
}) {
  // --- THIS IS THE FIX ---
  // Use destructuring to get topicId from params.
  // This satisfies the Next.js static analyzer.
  const { topicId } = params;
  // -----------------------

  const { topic, contentBlocks, languages } = await getPageData(
    topicId // Pass the variable here
  );

  if (!topic) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Edit Topic</h1>
      <EditTopicFormLoader
        topic={topic}
        initialContentBlocks={contentBlocks as any}
        languages={languages}
      />
    </div>
  );
}