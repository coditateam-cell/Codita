// src/app/admin/tests/[topicId]/edit/page.tsx (Corrected)
import { createServer } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import TestEditorClient from "@/components/admin/TestEditorClient";
import { Toaster } from "@/components/ui/sonner";

export const dynamic = 'force-dynamic';

// Helper function to fetch all necessary data safely
async function getTestDataForTopic(topicId: string) {
    const supabase = await createServer();

    const { data: topic } = await supabase
        .from('topics')
        .select('id, title')
        .eq('id', topicId)
        .single();

    if (!topic) {
        return { topic: null, tests: [], allQuestions: [] };
    }

    // Fetch tests and questions in parallel
    const [testsRes, allQuestionsRes] = await Promise.all([
        supabase
            .from('tests')
            .select('id, test_type, test_questions(question_id)')
            .eq('topic_id', topicId),
        supabase
            .from('questions')
            .select('id, question_text, difficulty, question_type')
    ]);

    return { 
        topic, 
        tests: testsRes.data || [], 
        allQuestions: allQuestionsRes.data || [] 
    };
}

export default async function EditTopicTestsPage({ params }: { params: { topicId: string } }) {
    // Call the dedicated data fetching function with the param
    const { topic, tests, allQuestions } = await getTestDataForTopic(params.topicId);

    if (!topic) {
        notFound();
    }

    return (
        <main className="container mx-auto p-6 lg:p-10">
            <Toaster richColors />
            <Link href="/admin/tests" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to All Topics
            </Link>
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Manage Tests for: {topic.title}</h1>
                <p className="text-gray-500">Add or remove questions for this topic's assignments and tests.</p>
            </div>

            <TestEditorClient
                topicId={topic.id}
                initialTests={tests}
                allQuestions={allQuestions}
            />
        </main>
    );
}