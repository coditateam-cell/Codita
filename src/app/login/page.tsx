// src/app/login/page.tsx (Redesigned to match Landing Page)
'use client';

import { useState, useEffect } from 'react';
import AuthButton from '@/components/auth/AuthButton';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles, Code, Zap } from 'lucide-react';
import Particles from '@/components/Particles';

const setCookie = (name: string, value: string, days: number) => {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "")  + expires + "; path=/";
}

// Floating particles component for login page
function FloatingParticles() {
    const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });
    const [isClient, setIsClient] = useState(false);
    const particles = Array.from({ length: 30 }, (_, i) => i);

    useEffect(() => {
        setIsClient(true);
        if (typeof window !== 'undefined') {
            setDimensions({ width: window.innerWidth, height: window.innerHeight });

            const handleResize = () => {
                setDimensions({ width: window.innerWidth, height: window.innerHeight });
            };

            window.addEventListener('resize', handleResize);
            return () => window.removeEventListener('resize', handleResize);
        }
    }, []);

    if (!isClient) {
        return <div className="absolute inset-0 overflow-hidden pointer-events-none" />;
    }

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {particles.map((particle) => {
                const seedX = (particle * 123.456) % 1;
                const seedY = (particle * 789.012) % 1;
                const seedDuration = (particle * 345.678) % 1;
                
                return (
                    <motion.div
                        key={particle}
                        className="absolute w-1 h-1 bg-blue-400/20 rounded-full"
                        initial={{
                            x: seedX * dimensions.width,
                            y: seedY * dimensions.height,
                        }}
                        animate={{
                            x: [(seedX * dimensions.width), ((seedX + 0.3) % 1) * dimensions.width, seedX * dimensions.width],
                            y: [(seedY * dimensions.height), ((seedY + 0.3) % 1) * dimensions.height, seedY * dimensions.height],
                        }}
                        transition={{
                            duration: 20 + seedDuration * 10,
                            repeat: Infinity,
                            repeatType: "loop",
                            ease: "linear",
                        }}
                    />
                );
            })}
        </div>
    );
}

export default function LoginPage() {
    const [isSignUp, setIsSignUp] = useState(true);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const refCode = params.get('ref');
        if (refCode) {
            setCookie('referral_code', refCode, 1);
        }
    }, []);

    return (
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

            {/* Floating particles */}
            <FloatingParticles />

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

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 min-h-screen">
                {/* Left Column: Branding & Visual */}
                <div className="relative flex flex-col justify-between p-8 lg:p-12">
                    {/* Back to home button */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <Link href="/" className="flex items-center gap-2 text-slate-300 hover:text-blue-400 transition-colors group">
                            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                            <span>Back to Home</span>
                        </Link>
                    </motion.div>

                    {/* Logo and branding */}
                    <div className="flex-1 flex flex-col justify-center">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="mb-8"
                        >
                            <Link href="/" className="flex items-center gap-3 mb-8">
                                <motion.div
                                    animate={{ rotate: [0, 360] }}
                                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                                >
                                    <Image src="/logo.png" alt="Codita Logo" width={60} height={60} className="rounded-lg shadow-2xl shadow-blue-500/50" />
                                </motion.div>
                                <span className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                                    Codita
                                </span>
                            </Link>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.4 }}
                        >
                            <h2 className="text-4xl lg:text-5xl font-bold leading-tight mb-6 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                                The Journey of a Thousand Lines of Code Begins with a Single Step.
                            </h2>
                            <p className="text-xl text-slate-300 mb-8">
                                You&apos;re in the right place to start your coding mastery.
                            </p>

                            {/* Feature highlights */}
                            <div className="space-y-4">
                                {[
                                    { icon: Code, text: "Personalized Learning Path" },
                                    { icon: Zap, text: "Gamified Experience" },
                                    { icon: Sparkles, text: "AI-Powered Guidance" }
                                ].map((feature, index) => (
                                    <motion.div
                                        key={feature.text}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                                        className="flex items-center gap-3 text-slate-300"
                                    >
                                        <feature.icon className="h-5 w-5 text-blue-400" />
                                        <span>{feature.text}</span>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* Floating code elements */}
                    <div className="absolute inset-0 pointer-events-none hidden lg:block">
                        {['def learn():', 'import success', 'while coding:', 'return mastery'].map((code, i) => (
                            <motion.div
                                key={code}
                                className="absolute text-blue-400/20 font-mono text-sm"
                                initial={{ opacity: 0 }}
                                animate={{
                                    opacity: [0, 0.3, 0],
                                    x: [Math.random() * 400, Math.random() * 400],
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
                </div>
                
                {/* Right Column: Login Form */}
                <div className="flex flex-col items-center justify-center p-8 lg:p-12 relative">
                    {/* Glassmorphism container */}
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="w-full max-w-md bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl"
                    >
                        <div className="mb-8 text-center">
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.5 }}
                                className="text-3xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent mb-3"
                            >
                                {isSignUp ? 'Create Your Account' : 'Welcome Back!'}
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.6 }}
                                className="text-slate-400"
                            >
                                {isSignUp ? 'Let\'s get you started on your coding journey.' : 'Sign in to continue your learning adventure.'}
                            </motion.p>
                        </div>
                        
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.7 }}
                        >
                            <AuthButton />
                        </motion.div>
                        
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.8 }}
                            className="mt-6 text-center text-sm text-slate-400"
                        >
                            {isSignUp ? (
                                <>
                                    Already have an account?{' '}
                                    <button 
                                        onClick={() => setIsSignUp(false)} 
                                        className="font-semibold text-blue-400 hover:text-blue-300 transition-colors hover:underline"
                                    >
                                        Sign In
                                    </button>
                                </>
                            ) : (
                                <>
                                    Don&apos;t have an account?{' '}
                                    <button 
                                        onClick={() => setIsSignUp(true)} 
                                        className="font-semibold text-blue-400 hover:text-blue-300 transition-colors hover:underline"
                                    >
                                        Sign Up
                                    </button>
                                </>
                            )}
                        </motion.div>

                        {/* Trust indicators */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.9 }}
                            className="mt-8 pt-6 border-t border-slate-700/50"
                        >
                            <div className="flex items-center justify-center gap-6 text-xs text-slate-500">
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                    <span>Secure</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                    <span>Free Forever</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                    <span>10K+ Students</span>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}