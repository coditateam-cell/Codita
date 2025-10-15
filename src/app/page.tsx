// src/app/page.tsx (Fully Upgraded with Split-Text Hero Section)
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { motion } from 'framer-motion';
import ScrollReveal from '@/components/landing/ScrollReveal';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';

// Header component to show correct button based on login state
function LandingHeader() {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const supabase = createClient();
        const fetchUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUser(data.user);
        };
        fetchUser();
    }, []);

    return (
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-background/80 backdrop-blur-sm">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl">
                <Image src="/logo.png" alt="Codita Logo" width={32} height={32} className="rounded-lg" />
                <span>Codita</span>
            </Link>
            <div className="flex items-center gap-4">
                <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
                    <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
                    <Link href="/leaderboard" className="hover:text-primary transition-colors">Dashboard</Link>
                </nav>
                <Button asChild>
                    <Link href={user ? "/dashboard" : "/login"}>
                        {user ? "Go to Dashboard" : "Get Started"}
                    </Link>
                </Button>
            </div>
        </header>
    );
}

// The main Landing Page component
export default function LandingPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background text-neutral-900 dark:text-neutral-100">
            <LandingHeader />
            <main className="flex-1 pt-15">
                {/* Section 1: Hero */}
                <section className="relative h-screen w-full overflow-hidden">
                    {/* Background Image */}
                    <div className="absolute top-0 right-0 h-full w-3/4">
                        <Image
                            src="/hero-image.png"
                            alt="A developer focused on their code"
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>

                    {/* Content */}
                    <div className="relative z-10 h-full flex flex-col justify-center items-start p-8 lg:p-12 w-full md:w-1/2">
                         <motion.div 
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8, delay: 0.1 }}
  className="flex items-center justify-center gap-3 mb-10"
>
  <Image src="/logo.png" alt="Codita Logo" width={75} height={75} className="rounded-lg" />
  <span className="text-7xl font-bold">Codita</span>
</motion.div>
                         <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="max-w-xl"
                        >
                            {/* The Split-Text Effect Container */}
                            <div className="relative">
                                {/* Bottom Layer Text (White) */}
                                <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-white dark:text-neutral-900">
                                    Stop Learning Code. Start Mastering It.
                                </h1>
                                {/* Top Layer Text (Black), clipped */}
                                <h1 
                                    className="absolute top-0 left-0 text-5xl lg:text-7xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 "
                                    style={{ clipPath: 'polygon(0 0, 60.5% 0, 60.5% 100%, 0 100%)' }}
                                    
                                >
                                    Stop Learning Code. Start Mastering It.
                                </h1>
                            </div>
                            
                            <p className="mt-6 text-lg text-muted-foreground md:w-1/2">
                                Your personalized, gamified path to becoming a Python pro, faster than you thought possible.
                            </p>
                            <div className="mt-8">
                                <Button size="lg" asChild>
                                    <Link href="/login" className="flex items-center">
                                        Get Started for Free <ArrowRight className="ml-2 h-5 w-5" />
                                    </Link>
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                </section>
                
                {/* Section 2: Core Promise */}
                <section className="py-24 text-center bg-muted/30">
                    <ScrollReveal>
                        <h2 className="text-4xl md:text-5xl font-bold text-primary">
                            The Complete Python Mastery Course is Free! Forever!
                        </h2>
                        <p className="mt-4 text-4xl font-semibold text-muted-foreground">
                            Coming Soon: Data Structures & Algorithms, C++, and more....
                        </p>
                        
                    </ScrollReveal>
                </section>

                {/* Section 3: Features */}
                <section id="features" className="py-24">
                    <div className="container mx-auto space-y-24">
                        <ScrollReveal>
                            <div className="grid md:grid-cols-2 gap-12 items-center">
                                <div>
                                    <h3 className="text-3xl font-bold">Goodbye, Cookie-Cutter Courses.</h3>
                                    <p className="mt-4 text-muted-foreground">You don't read a dictionary to learn a language. Codita analyzes your goals to build a truly unique roadmap just for you.</p>
                                    <ul className="mt-6 space-y-2">
                                        <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> Personalized Path Generation</li>
                                        <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> Adaptable to Your Pace</li>
                                        <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> Focus on Your Goals</li>
                                    </ul>
                                </div>
                                <div className="bg-background p-4 rounded-lg shadow-lg border">
                                    <Image src="/roadmap-visual.jpg" alt="Personalized learning path visual" width={500} height={300} className="rounded-md w-full" />
                                </div>
                            </div>
                        </ScrollReveal>
                        <ScrollReveal>
                            <div className="grid md:grid-cols-2 gap-12 items-center">
                                <div className="bg-background p-4 rounded-lg shadow-lg border md:order-last">
                                   <Image src="/leaderboard-visual.jpg" alt="University Leaderboard Visual" width={500} height={300} className="rounded-md w-full" />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold">Compete Where It Matters.</h3>
                                    <p className="mt-4 text-muted-foreground">See how you rank against peers from your own university. Climb the ranks, represent your college, and then take on the world on our global leaderboard.</p>
                                </div>
                            </div>
                        </ScrollReveal>
                    </div>
                </section>
                
                {/* Section 4: Final CTA */}
                <section className="py-24 text-center bg-muted/30">
                    <ScrollReveal>
                        <h2 className="text-4xl font-bold">Ready to Start Your Journey?</h2>
                        <div className="mt-8">
                            <Button size="lg" asChild>
                                <Link href="/login">Sign Up with Google</Link>
                            </Button>
                        </div>
                    </ScrollReveal>
                </section>
            </main>
        </div>
    );
}