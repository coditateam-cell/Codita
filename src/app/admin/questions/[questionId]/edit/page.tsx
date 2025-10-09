// src/app/admin/questions/[questionId]/edit/page.tsx (Corrected)
import { createServer } from "@/lib/supabase/server";
import QuestionForm from "@/components/admin/QuestionForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";

export const dynamic = 'force-dynamic';

// --- Helper function to fetch all necessary data ---
async function fetchQuestionData(questionId: string) {
    const supabase = await createServer();

    const { data: question } = await supabase
        .from('questions')
        .select('*')
        .eq('id', questionId)
        .single();

    if (!question) {
        return { question: null, topics: [] };
    }

    const { data: topics } = await supabase
        .from('topics')
        .select('id, title')
        .order('order_number');

    return { question, topics: topics || [] };
}


// --- The Page Component ---
export default async function EditQuestionPage({ params }: { params: { questionId: string } }) {
    
    // This is the fix: We await the params to get the questionId
    const { questionId } = await params;

    // Call the dedicated data fetching function with the resolved ID
    const { question, topics } = await fetchQuestionData(questionId);

    // If the question doesn't exist, trigger a 404 page
    if (!question) {
        notFound();
    }

    return (
        <main className="container mx-auto p-6 lg:p-10">
            {/* Added a Toaster here for better user feedback on save */}
            <Toaster richColors /> 
            <Link href="/admin/questions" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Question Bank
            </Link>
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Edit Question</h1>
                <p className="text-gray-500">Modify the details of this question.</p>
            </div>
            
            <QuestionForm topics={topics} initialData={question} />
        </main>
    );
}