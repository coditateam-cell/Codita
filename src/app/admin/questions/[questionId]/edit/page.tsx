// src/app/admin/questions/[questionId]/edit/page.tsx
import { createServer } from "@/lib/supabase/server";
import QuestionForm from "@/components/admin/QuestionForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function EditQuestionPage({ params }: { params: { questionId: string } }) {
    const supabase = await createServer();
    const { data: topics } = await supabase.from('topics').select('id, title').order('order_number');
    const { data: question } = await supabase.from('questions').select('*').eq('id', params.questionId).single();

    if (!question) {
        return notFound();
    }

    return (
        <main className="container mx-auto p-6 lg:p-10">
            <Link href="/admin/questions" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Question Bank
            </Link>
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Edit Question</h1>
                <p className="text-gray-500">Modify the details of this question.</p>
            </div>
            <QuestionForm topics={topics || []} initialData={question} />
        </main>
    );
}