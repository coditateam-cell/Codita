// src/app/(dashboard)/set-schedule/page.tsx (Updated & Corrected)
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Loader2, ArrowRight, CalendarIcon } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const daysBetween = (start?: Date, end?: Date): number => {
    if (!start || !end) return 0;
    const oneDay = 24 * 60 * 60 * 1000;
    const startTime = Math.min(start.getTime(), end.getTime());
    const endTime = Math.max(start.getTime(), end.getTime());
    return Math.round(Math.abs((endTime - startTime) / oneDay)) + 1;
};

export default function SetSchedulePage() {
    const router = useRouter();
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [uncompletedTopics, setUncompletedTopics] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        async function getTopicCount() {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return router.push('/login');

            const { count } = await supabase
                .from('user_roadmap_topics')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user.id)
                .filter('status', 'in', '("not_started","in_progress")');
            
            setUncompletedTopics(count || 0);
            setIsLoading(false);
        }
        getTopicCount();
    }, [router]);

    const handleSaveSchedule = async () => {
        if (!dateRange?.from || !dateRange.to) {
            toast.error('Please select a start and end date.');
            return;
        }

        setIsSaving(true);
        const promise = fetch('/api/schedule-roadmap', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                startDate: dateRange.from.toISOString(),
                endDate: dateRange.to.toISOString(),
            }),
        });

        toast.promise(promise, {
            loading: 'Calculating your daily plan...',
            success: () => {
                // THIS IS THE ONLY CHANGE
                router.push('/dashboard'); // The final step now goes to the dashboard
                return 'Your schedule is set!';
            },
            error: (err) => `Failed to save: ${err.message}`,
        });

        try { await promise; } catch (e) { /* error handled by toast */ } 
        finally { setIsSaving(false); }
    };
    
    const totalDays = daysBetween(dateRange?.from, dateRange?.to);
    const topicsPerDay = totalDays > 0 ? Math.ceil(uncompletedTopics / totalDays) : 0;
    const timePerDay = topicsPerDay * 20; // Assuming 20 mins per topic

    return (
        <main className="container mx-auto p-6 lg:p-10 flex items-center justify-center min-h-screen">
            <Toaster richColors />
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="w-full max-w-lg"
            ></motion.div>
            <Card className="w-full max-w-lg animate-in fade-in-50">
                <CardHeader>
                    <CardTitle className="text-2xl">Set Your Learning Schedule</CardTitle>
                    <CardDescription>
                        Pick a start and end date. We'll create a daily plan to keep you on track.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn("justify-start text-left font-normal", !dateRange?.from && "text-muted-foreground")}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {dateRange?.from ? format(dateRange.from, "PPP") : <span>Start date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={dateRange?.from}
                                    onSelect={(day) => setDateRange({ from: day, to: dateRange?.to })}
                                    disabled={{ before: new Date(new Date().setDate(new Date().getDate() - 1)) }}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                         <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn("justify-start text-left font-normal", !dateRange?.to && "text-muted-foreground")}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {dateRange?.to ? format(dateRange.to, "PPP") : <span>End date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={dateRange?.to}
                                    onSelect={(day) => setDateRange({ from: dateRange?.from, to: day })}
                                    disabled={{ before: dateRange?.from || new Date(new Date().setDate(new Date().getDate() - 1)) }}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                    
                    {isLoading ? (
                         <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin"/></div>
                    ) : (
                        dateRange?.to && totalDays > 0 && (
                            <div className="text-center p-4 bg-muted/50 rounded-lg">
                                <p className="font-semibold">{uncompletedTopics} topics to complete in {totalDays} days.</p>
                                <p className="text-xl font-bold text-primary">
                                    ~{topicsPerDay} {topicsPerDay === 1 ? 'topic' : 'topics'} / day
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Estimated commitment: {Math.round(timePerDay)} - {Math.round(timePerDay * 1.5)} minutes per day.
                                </p>
                            </div>
                        )
                    )}
                </CardContent>
                <CardContent className="border-t pt-6 flex justify-end">
                    <Button onClick={handleSaveSchedule} disabled={isSaving || isLoading || !dateRange?.to}>
                         {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Set Schedule & Start Learning <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </CardContent>
            </Card>
        </main>
    );
}