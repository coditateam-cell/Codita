// src/app/admin/page.tsx (Updated)
import Link from "next/link";
import { createServer } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, BookCopy, HelpCircle } from "lucide-react"; // Import new icons

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const supabase = await createServer();
    const { data: topics, error } = await supabase
        .from('topics')
        .select('id, title, category, order_number')
        .order('order_number', { ascending: true });

    if (error) return <p className="text-red-500 p-4">Error loading topics: {error.message}</p>;

    return (
        <main className="container mx-auto p-6 lg:p-10">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                    <p className="text-gray-500">Manage your platform&apos;s content here.</p>
                </div>
            </div>
            
            {/* --- NEW SECTION --- */}
            <div className="grid md:grid-cols-2 gap-8">
                {/* Topics Management Card */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2"><BookCopy /> Topics & Content</CardTitle>
                        <Link href="/admin/topics/new">
                            <Button size="sm">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Topic
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {topics?.map((topic) => (
                                <div key={topic.id} className="flex justify-between items-center p-3 border rounded-md bg-background">
                                    <div>
                                        <p className="font-semibold">{topic.order_number}. {topic.title}</p>
                                        <p className="text-sm text-muted-foreground">{topic.category}</p>
                                    </div>
                                    <Link href={`/admin/topics/${topic.id}/edit`}>
                                        <Button variant="outline" size="sm">Edit</Button>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Question Bank Management Card */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                         <CardTitle className="flex items-center gap-2"><HelpCircle /> Question Bank</CardTitle>
                        <Link href="/admin/questions">
                            <Button size="sm">
                                Manage All Questions
                            </Button>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            This is the central repository for all questions. Create and edit theory (MCQ) and coding questions here. These questions will be used to build topic assignments, tests, and the dynamic test generator.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}