// src/app/(onboarding)/onboarding/page.tsx (Add BG Image Here)
'use client';

import { createClient } from '@/lib/supabase/client';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation'; // Import useRouter
import { motion } from 'framer-motion';

export default function OnboardingPage() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter(); // Initialize router

    useEffect(() => {
        const supabase = createClient();
        const fetchUser = async () => {
            const { data } = await supabase.auth.getUser();
            if (!data.user) {
                // If no user, redirect to login
                router.push('/login');
            } else {
                setUser(data.user);
            }
            setIsLoading(false);
        };
        fetchUser();
    }, [router]); // Add router to dependency array

    if (isLoading) {
        // Use a simple loader consistent with the layout
        return <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />;
    }

    if (!user) {
        // This likely won't be reached due to the redirect, but good practice
        return <p className="text-center">Redirecting to login...</p>;
    }

    return (
        // Add a relative container to position the background within
        // Use 'isolate' to create a stacking context
        // Ensure it takes necessary space but relies on layout for centering
        <div className="relative isolate w-full max-w-2xl "> {/* Adjusted max-width for wizard */}

            {/* --- ADD BACKGROUND IMAGE CONTAINER (Behind Wizard) --- */}
            {/* Positioned absolutely within the relative parent */}
            {/* z-[-1] places it behind the wizard */}
            {/* Inset classes stretch it; adjust negative values */}
            {/* Added blur */}
            <div
                className="fixed inset-0 z-[-1] bg-[url('/onboarding.jpg')] bg-cover bg-center dark:opacity-20 "
            />

            
            {/* --- END BACKGROUND IMAGE CONTAINER --- */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
            >
            {/* Render the OnboardingWizard component on top */}
            <OnboardingWizard user={user} />
            </motion.div>
        </div>
    );
}