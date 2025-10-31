// src/app/(onboarding)/onboarding/page.tsx (Enhanced with Landing Page Aesthetic)
'use client';

import { createClient } from '@/lib/supabase/client';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { Loader2, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Particles from '@/components/Particles';
import ClickSpark from '@/components/ClickSpark';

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
                        <Sparkles className="h-12 w-12 text-blue-400" />
                    </motion.div>
                    <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
                    <p className="text-slate-300 text-lg">Preparing your journey...</p>
                </motion.div>
                </div>
            </ClickSpark>
        );
    }

    if (!user) {
        return (
            <ClickSpark
                sparkColor='#fff'
                sparkSize={10}
                sparkRadius={15}
                sparkCount={8}
                duration={400}
            >
                <div className="min-h-screen w-full bg-black text-white flex items-center justify-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        <p className="text-slate-300 text-lg">Redirecting to login...</p>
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
                    particleCount={100}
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
                {['def personalize():', 'import preferences', 'class Journey:', 'return roadmap', 'async def learn():'].map((code, i) => (
                    <motion.div
                        key={code}
                        className="absolute text-blue-400/20 font-mono text-sm"
                        initial={{ opacity: 0 }}
                        animate={{
                            opacity: [0, 0.3, 0],
                            x: [Math.random() * 1200, Math.random() * 1200],
                            y: [Math.random() * 800, Math.random() * 800],
                        }}
                        transition={{
                            duration: 18 + i * 2,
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
                <div className="w-full max-w-4xl">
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
                                <Sparkles className="h-16 w-16 text-blue-400" />
                            </motion.div>
                            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                                Let&apos;s Personalize Your Journey
                            </h1>
                            <p className="text-slate-300 text-xl max-w-2xl mx-auto">
                                Tell us about your goals and preferences so we can create the perfect learning path for you
                            </p>
                        </motion.div>

                        {/* Wizard Container */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl"
                        >
                            <OnboardingWizard user={user} />
                        </motion.div>
                    </motion.div>
                </div>
            </div>
            </div>
        </ClickSpark>
    );
}