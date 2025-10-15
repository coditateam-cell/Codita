// src/components/admin/NotificationForm.tsx
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, Send } from 'lucide-react';

const announcementSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters long.'),
  body: z.string().min(10, 'Body must be at least 10 characters long.'),
  link_href: z.string().url().optional().or(z.literal('')),
});

type AnnouncementFormData = z.infer<typeof announcementSchema>;

export default function NotificationForm() {
    const [isSending, setIsSending] = useState(false);
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<AnnouncementFormData>({
        resolver: zodResolver(announcementSchema),
    });

    const onSubmit = async (data: AnnouncementFormData) => {
        setIsSending(true);
        const promise = fetch('/api/admin/announcements', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        toast.promise(promise, {
            loading: 'Sending announcement to all users...',
            success: () => {
                reset({ title: '', body: '', link_href: '' });
                return 'Announcement sent successfully!';
            },
            error: (err) => `Failed to send: ${err.message || 'An error occurred.'}`,
            finally: () => setIsSending(false),
        });
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...register('title')} placeholder="e.g., New Feature Update!" />
                {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="body">Body</Label>
                <Textarea id="body" {...register('body')} placeholder="Describe the announcement..." rows={4} />
                {errors.body && <p className="text-sm text-red-600">{errors.body.message}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor="link_href">Link (Optional)</Label>
                <Input id="link_href" {...register('link_href')} placeholder="https://your-app.com/features/new" />
                {errors.link_href && <p className="text-sm text-red-600">{errors.link_href.message}</p>}
                <p className="text-xs text-muted-foreground">If provided, clicking the notification will navigate to this URL.</p>
            </div>
            <div className="flex justify-end">
                <Button type="submit" disabled={isSending}>
                    {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    Send to All Users
                </Button>
            </div>
        </form>
    );
}