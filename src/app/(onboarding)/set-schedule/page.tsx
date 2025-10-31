// src/app/(onboarding)/set-schedule/page.tsx (Add BG Image)
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'; // Import CardFooter
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Loader2, ArrowRight, CalendarIcon } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import Particles from '@/components/Particles';
import ClickSpark from '@/components/ClickSpark';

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
        // ... (useEffect logic remains the same) ...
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
        // ... (handleSaveSchedule logic remains the same) ...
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
                router.push('/dashboard');
                return 'Your schedule is set!';
            },
            error: (err) => `Failed to save: ${err.message}`, // Adjusted error message
            finally: () => setIsSaving(false),
        });

        try { await promise; } catch { /* error handled by toast */ }
    };

    const totalDays = daysBetween(dateRange?.from, dateRange?.to);
    const topicsPerDay = totalDays > 0 ? Math.ceil(uncompletedTopics / totalDays) : 0;
    const timePerDay = topicsPerDay * 20; // Assuming 20 mins per topic

    if (isLoading) {
        return (
            <ClickSpark
                sparkColor='#fff'
                sparkSize={10}
                sparkRadius={15}
                sparkCount={8}
                duration={400}
            >
                <div className="min-h-screen w-full bg-black text-white flex items-center justify-center relative overflow-hidden">
                {/* Animated background grid */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10" />
                    <motion.div
                        className="absolute inset-0"
                        style={{
                            backgroundImage: `
                                linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
                            `,
                            backgroundSize: '50px 50px',
                        }}
                        animate={{
                            backgroundPosition: ['0px 0px', '50px 50px'],
                        }}
                        transition={{
                            duration: 20,
                            repeat: Infinity,
                            ease: 'linear',
                        }}
                    />
                </div>

                {/* Particle background */}
                <div className="absolute inset-0 z-0">
                    <Particles
                        particleColors={['#0061FF', '#7F00FF']}
                        particleCount={60}
                        particleSpread={10}
                        speed={0.05}
                        particleBaseSize={200}
                        moveParticlesOnHover={false}
                        alphaParticles={false}
                        disableRotation={false}
                    />
                </div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="flex flex-col items-center gap-4 relative z-10"
                >
                    <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                        <CalendarIcon className="h-12 w-12 text-blue-400" />
                    </motion.div>
                    <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
                    <p className="text-slate-300 text-lg">Loading your topics...</p>
                </motion.div>
                </div>
            </ClickSpark>
        );
    }

    return (
        <ClickSpark
            sparkColor='#fff'
            sparkSize={10}
            sparkRadius={15}
            sparkCount={8}
            duration={400}
        >
            <div className="min-h-screen w-full bg-black text-white overflow-hidden relative">
                <Toaster richColors />
            
            {/* Animated background grid */}
            <div className="absolute inset-0 opacity-20">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10" />
                <motion.div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `
                            linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
                        `,
                        backgroundSize: '50px 50px',
                    }}
                    animate={{
                        backgroundPosition: ['0px 0px', '50px 50px'],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                />
            </div>

            {/* Particle background */}
            <div className="absolute inset-0 z-0">
                <Particles
                    particleColors={['#0061FF', '#7F00FF']}
                    particleCount={80}
                    particleSpread={10}
                    speed={0.05}
                    particleBaseSize={200}
                    moveParticlesOnHover={true}
                    alphaParticles={false}
                    disableRotation={false}
                />
            </div>

            {/* Floating code elements */}
            <div className="absolute inset-0 pointer-events-none">
                {['def schedule():', 'import time', 'class Plan:', 'return consistency'].map((code, i) => (
                    <motion.div
                        key={code}
                        className="absolute text-blue-400/20 font-mono text-sm"
                        initial={{ opacity: 0 }}
                        animate={{
                            opacity: [0, 0.3, 0],
                            x: [Math.random() * 800, Math.random() * 800],
                            y: [Math.random() * 600, Math.random() * 600],
                        }}
                        transition={{
                            duration: 15 + i * 2,
                            repeat: Infinity,
                            delay: i * 3,
                        }}
                    >
                        {code}
                    </motion.div>
                ))}
            </div>

            {/* Main content container */}
            <div className="relative z-10 flex items-center justify-center min-h-screen p-6">
                <div className="w-full max-w-2xl">
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                    >
                        {/* Header Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="text-center mb-12"
                        >
                            <motion.div
                                animate={{ rotate: [0, 360] }}
                                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                                className="inline-block mb-6"
                            >
                                <CalendarIcon className="h-16 w-16 text-blue-400" />
                            </motion.div>
                            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                                Set Your Learning Schedule
                            </h1>
                            <p className="text-slate-300 text-xl max-w-2xl mx-auto">
                                Pick a start and end date. We&apos;ll create a daily plan to keep you on track.
                            </p>
                        </motion.div>

                        {/* Schedule Container */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="bg-black/40 backdrop-blur-xl border border-slate-700/40 rounded-2xl p-8 shadow-2xl"
                        >
                            <div className="space-y-8">
                                {/* Date Selection */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.5, delay: 0.6 }}
                                    >
                                        <label className="block text-sm font-medium text-slate-300 mb-3">Start Date</label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-blue-400/50 transition-all duration-200",
                                                        !dateRange?.from && "text-slate-400"
                                                    )}
                                                >
                                                    <CalendarIcon className="mr-3 h-5 w-5 text-blue-400" />
                                                    {dateRange?.from ? format(dateRange.from, "PPP") : <span>Select start date</span>}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0 bg-slate-800 border-slate-600">
                                                <Calendar
                                                    mode="single"
                                                    selected={dateRange?.from}
                                                    onSelect={(day) => setDateRange({ from: day, to: dateRange?.to })}
                                                    disabled={{ before: new Date(new Date().setDate(new Date().getDate() - 1)) }}
                                                    initialFocus
                                                    className="bg-slate-800 text-white"
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.5, delay: 0.7 }}
                                    >
                                        <label className="block text-sm font-medium text-slate-300 mb-3">End Date</label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-purple-400/50 transition-all duration-200",
                                                        !dateRange?.to && "text-slate-400"
                                                    )}
                                                >
                                                    <CalendarIcon className="mr-3 h-5 w-5 text-purple-400" />
                                                    {dateRange?.to ? format(dateRange.to, "PPP") : <span>Select end date</span>}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0 bg-slate-800 border-slate-600">
                                                <Calendar
                                                    mode="single"
                                                    selected={dateRange?.to}
                                                    onSelect={(day) => setDateRange({ from: dateRange?.from, to: day })}
                                                    disabled={{ before: dateRange?.from || new Date(new Date().setDate(new Date().getDate() - 1)) }}
                                                    initialFocus
                                                    className="bg-slate-800 text-white"
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </motion.div>
                                </div>

                                {/* Schedule Preview */}
                                <AnimatePresence>
                                    {dateRange?.to && totalDays > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -20, scale: 0.95 }}
                                            transition={{ duration: 0.5 }}
                                            className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-400/30 rounded-xl p-6 text-center"
                                        >
                                            <div className="space-y-3">
                                                <p className="text-white font-semibold text-lg">
                                                    {uncompletedTopics} topics to complete in {totalDays} days
                                                </p>
                                                <div className="flex items-center justify-center gap-2">
                                                    <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                                                    <p className="text-2xl font-bold text-blue-400">
                                                        ~{topicsPerDay} {topicsPerDay === 1 ? 'topic' : 'topics'} / day
                                                    </p>
                                                    <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></div>
                                                </div>
                                                <p className="text-slate-300">
                                                    Estimated commitment: {Math.round(timePerDay)} - {Math.round(timePerDay * 1.5)} minutes per day
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Action Button */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.8 }}
                                    className="pt-6 border-t border-slate-700/50 flex justify-center"
                                >
                                    <motion.div
                                        whileHover={{ scale: 1.05, y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="inline-block"
                                    >
                                        <Button 
                                            onClick={handleSaveSchedule} 
                                            disabled={isSaving || !dateRange?.to}
                                            size="lg"
                                            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-2xl shadow-blue-500/25 px-8 py-4 text-lg relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <motion.div
                                                className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                                            />
                                            <div className="flex items-center relative z-10">
                                                {isSaving ? (
                                                    <>
                                                        <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                                                        Creating Your Schedule...
                                                    </>
                                                ) : (
                                                    <>
                                                        Set Schedule & Start Learning
                                                        <motion.div
                                                            animate={{ x: [0, 5, 0] }}
                                                            transition={{ duration: 1.5, repeat: Infinity }}
                                                        >
                                                            <ArrowRight className="ml-3 h-5 w-5" />
                                                        </motion.div>
                                                    </>
                                                )}
                                            </div>
                                        </Button>
                                    </motion.div>
                                </motion.div>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
            </div>
        </ClickSpark>
    );
}