// src/app/(auth)/onboarding/page.tsx
'use client';

import { createClient } from '@/lib/supabase/client';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';

export default function OnboardingPage() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const supabase = createClient();
        const fetchUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUser(data.user);
            setIsLoading(false);
        };
        fetchUser();
    }, []);

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
    if (!user) {
        return <p className="text-center mt-20">You must be logged in to access this page.</p>;
    }

    return <OnboardingWizard user={user} />;
}