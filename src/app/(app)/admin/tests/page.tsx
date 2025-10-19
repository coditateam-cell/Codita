// src/app/admin/tests/page.tsx
import { createServer } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, Edit } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function ManageTestsPage() {
    const supabase = await createServer();

    // Fetch all topics ordered correctly
    const { data: topics, error } = await supabase
        .from('topics')
        .select('id, title, category, order_number')
        .order('order_number', { ascending: true });

    if (error) {
        return <p className="text-red-500 p-4">Error loading topics.</p>;
    }

    return (
        <main className="container mx-auto p-6 lg:p-10">
            <Link href="/admin" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Dashboard
            </Link>
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Manage Topic Tests & Assignments</h1>
                <p className="text-gray-500">Select a topic to configure its assignment and mastery tests.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Topics</CardTitle>
                    <CardDescription>Click &quot;Manage&quot; to add or remove questions for a topic&apos;s tests.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {topics?.map((topic) => (
                            <div key={topic.id} className="flex justify-between items-center p-4 border rounded-lg bg-background">
                                <div>
                                    <p className="font-semibold">{topic.order_number}. {topic.title}</p>
                                    <p className="text-sm text-muted-foreground">{topic.category}</p>
                                </div>
                                <Link href={`/admin/tests/${topic.id}/edit`}>
                                    <Button variant="outline">
                                        <Edit className="mr-2 h-4 w-4" />
                                        Manage
                                    </Button>
                                </Link>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </main>
    );
}