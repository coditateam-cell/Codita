// src/app/(auth)/login/page.tsx (Updated & Enhanced)
'use client';

import { useState } from 'react';
import AuthButton from '@/components/auth/AuthButton';
import Image from 'next/image';

export default function LoginPage() {
    const [isSignUp, setIsSignUp] = useState(true);

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-black p-4">
            <div className="w-full max-w-4xl rounded-xl bg-white dark:bg-gray-900 shadow-2xl md:grid md:grid-cols-2 animate-in fade-in-50 duration-500">
                {/* Left Side: Branding & Messaging */}
                <div className="relative hidden flex-col justify-between bg-gray-900 p-10 text-white md:flex rounded-l-xl">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-90 rounded-l-xl"></div>
                    <div className="relative z-10 flex items-center gap-3 text-2xl font-bold">
                        <Image src="/favicon.ico" alt="Codita Logo" width={40} height={40} className="rounded-md" />
                        Codita
                    </div>
                    <div className="relative z-10">
                        <h2 className="text-3xl font-bold leading-tight">
                            Master coding the fun way.
                        </h2>
                        <p className="mt-4 text-gray-300">
                            Your personalized, confidence-boosting journey to becoming a developer starts here.
                        </p>
                    </div>
                </div>
                
                {/* Right Side: Login/Sign Up Action */}
                <div className="flex flex-col items-center justify-center p-8">
                    <div className="w-full max-w-xs">
                        <div className="mb-8 text-center">
                            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                                {isSignUp ? 'Create Your Account' : 'Welcome Back!'}
                            </h1>
                            <p className="mt-2 text-gray-500 dark:text-gray-400">
                                {isSignUp ? 'Get started on your personalized learning path.' : 'Sign in to continue your journey.'}
                            </p>
                        </div>
                        <AuthButton />
                        <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
                            {isSignUp ? (
                                <>
                                    Already have an account?{' '}
                                    <button onClick={() => setIsSignUp(false)} className="font-semibold text-blue-600 hover:underline">
                                        Sign In
                                    </button>
                                </>
                            ) : (
                                <>
                                    Don't have an account?{' '}
                                    <button onClick={() => setIsSignUp(true)} className="font-semibold text-blue-600 hover:underline">
                                        Sign Up
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}