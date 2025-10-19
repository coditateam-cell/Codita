// src/app/(auth)/login/page.tsx (Final Version with Gradient)
'use client';

import { useState, useEffect } from 'react';
import AuthButton from '@/components/auth/AuthButton';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

const setCookie = (name: string, value: string, days: number) => {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "")  + expires + "; path=/";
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
        <div className="min-h-screen w-full grid grid-cols-1 md:grid-cols-2">
            {/* Left Column: Branding & Visual */}
            <div className="relative hidden md:flex flex-col justify-between p-10 text-white">
                <Image 
                    src="/hero-image.png"
                    alt="Developer environment"
                    fill
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-black opacity-80" />

                <div className="relative z-10">
                    <Link href="/" className="flex items-center gap-2 font-bold text-xl">
                        <Image src="/logo.png" alt="Codita Logo" width={50} height={50} className="rounded-lg" />
                        <span className='text-5xl'>Codita</span>
                    </Link>
                </div>
                <div className="relative z-10">
                    <h2 className="text-4xl font-bold leading-tight">
                        The Journey of a Thousand Lines of Code Begins with a Single Step.
                    </h2>
                    <p className="mt-4 text-white/70">
                        You&apos;re in the right place to start.
                    </p>
                </div>
            </div>
            
            {/* Right Column: Login/Sign Up Action */}
            {/* --- THE FIX IS HERE --- */}
            <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
                 <div className="absolute top-4 left-4 md:hidden">
                    <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground">
                        <ArrowLeft className="h-4 w-4" /> Back to Home
                    </Link>
                </div>

                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-xs"
                >
                    <div className="mb-8 text-center">
                        <h1 className="text-3xl font-bold text-foreground">
                            {isSignUp ? 'Create Your Account' : 'Welcome Back!'}
                        </h1>
                        <p className="mt-2 text-muted-foreground">
                            {isSignUp ? 'Lets get you started.' : 'Sign in to continue your journey.'}
                        </p>
                    </div>
                    
                    <AuthButton />
                    
                    <div className="mt-6 text-center text-sm text-muted-foreground">
                        {isSignUp ? (
                            <>
                                Already have an account?{' '}
                                <button onClick={() => setIsSignUp(false)} className="font-semibold text-primary hover:underline">
                                    Sign In
                                </button>
                            </>
                        ) : (
                            <>
                                Don&apos;t have an account?{' '}
                                <button onClick={() => setIsSignUp(true)} className="font-semibold text-primary hover:underline">
                                    Sign Up
                                </button>
                            </>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}