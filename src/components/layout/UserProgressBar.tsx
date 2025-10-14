// src/components/layout/UserProgressBar.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { usePathname } from 'next/navigation';

export default function UserProgressBar() {
    const [progress, setProgress] = useState(0);
    const pathname = usePathname(); // Re-fetch on route change

    useEffect(() => {
        const fetchProgress = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                const [
                    { count: totalTopics },
                    { count: completedTopics }
                ] = await Promise.all([
                    supabase.from('user_roadmap_topics').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
                    supabase.from('user_topic_progress').select('*', { count: 'exact', head: true }).eq('user_id', user.id).not('level', 'is', null)
                ]);

                if (totalTopics !== null && totalTopics > 0) {
                    setProgress(Math.round(((completedTopics ?? 0) / totalTopics) * 100));
                } else {
                    setProgress(0);
                }
            }
        };

        fetchProgress();
    }, [pathname]); // Depend on pathname to refetch when navigating

    return (
        <div className="hidden h-2 w-64 rounded-full bg-gray-200 dark:bg-gray-700 md:block" title={`Overall Progress: ${progress}%`}>
            <div 
                className="h-full rounded-full bg-blue-500 transition-all duration-500" 
                style={{ width: `${progress}%` }}
            ></div>
        </div>
    );
}