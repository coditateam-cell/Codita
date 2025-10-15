// src/app/admin/notifications/page.tsx
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import NotificationForm from "@/components/admin/NotificationForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = 'force-dynamic';

export default function AdminNotificationsPage() {
    return (
        <main className="container mx-auto p-6 lg:p-10">
            <Toaster richColors position="top-center" />
            <Link href="/admin" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Dashboard
            </Link>
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Send Announcement</h1>
                <p className="text-gray-500">Send a notification to all users on the platform.</p>
            </div>
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>Compose Message</CardTitle>
                    <CardDescription>
                        This message will be sent as a notification to every registered user. Use it for important updates or announcements.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <NotificationForm />
                </CardContent>
            </Card>
        </main>
    );
}