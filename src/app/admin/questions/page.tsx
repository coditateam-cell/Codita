// src/app/admin/questions/page.tsx (Corrected)
import { createServer } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PlusCircle, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import QuestionList from "@/components/admin/QuestionList";

export const dynamic = 'force-dynamic';

export default async function QuestionsAdminPage() {
    const supabase = await createServer();

    // Fetch all questions and their related topic title
    const { data: rawQuestions, error: questionsError } = await supabase
        .from('questions')
        .select('id, question_text, question_type, difficulty, topics(id, title)')
        .order('created_at', { ascending: false });
    
    // Fetch all topics to populate the filter dropdown
    const { data: topics, error: topicsError } = await supabase
        .from('topics')
        .select('id, title')
        .order('order_number');

    if (questionsError || topicsError) {
        return <p className="text-red-500 p-4">Error loading data.</p>;
    }

    // --- THIS IS THE FIX ---
    // Process the raw data to ensure the 'topics' property is an object or null
    const questions = rawQuestions?.map(q => ({
        ...q,
        topics: Array.isArray(q.topics) ? q.topics[0] : q.topics,
    })) || [];
    // --- END OF FIX ---

    return (
        <main className="container mx-auto p-6 lg:p-10">
            <Link href="/admin" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Dashboard
            </Link>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Question Bank</h1>
                    <p className="text-gray-500">Manage all questions for your platform.</p>
                </div>
                <Link href="/admin/questions/new">
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add New Question
                    </Button>
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Questions</CardTitle>
                    <CardDescription>Filter by topic to see relevant questions or add a new one.</CardDescription>
                </CardHeader>
                <CardContent>
                    <QuestionList initialQuestions={questions} topics={topics || []} />
                </CardContent>
            </Card>
        </main>
    );
}