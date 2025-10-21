// src/app/page.tsx (Fully Upgraded with Course Cards)
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { motion } from 'framer-motion';
import ScrollReveal from '@/components/landing/ScrollReveal';
import { ArrowRight, CheckCircle, Check } from 'lucide-react'; // Import Check icon
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'; // Import Card components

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
                <Image src="/logo.png" alt="Codita Logo" width={40} height={40} className="rounded-lg" />
                <span className="text-4xl">Codita</span>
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
                {/* Section 1: Hero (This section is unchanged) */}
                <section className="relative h-screen w-full overflow-hidden">
                    <div className="absolute top-0 right-0 h-full w-3/4">
                        <Image src="/hero-image.png" alt="A developer focused on their code" fill className="object-cover" priority />
                    </div>
                    <div className="relative z-10 h-full flex flex-col justify-center items-start p-8 lg:p-12 w-full md:w-1/2">
                         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="flex items-center justify-center gap-3 mb-10" >
                            <Image src="/logo.png" alt="Codita Logo" width={75} height={75} className="rounded-lg" />
                            <span className="text-7xl font-bold">Codita</span>
                        </motion.div>
                         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="max-w-xl" >
                            <div className="relative">
                                <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-white dark:text-neutral-900">
                                    Stop Learning Code. Start Mastering It.
                                </h1>
                                <h1 className="absolute top-0 left-0 text-5xl lg:text-7xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 " style={{ clipPath: 'polygon(0 0, 53.5% 0, 53.5% 100%, 0 100%)' }} >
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
                
                {/* --- THIS IS THE UPDATED SECTION --- */}
                <section className="py-24 text-center bg-muted/30">
                    <ScrollReveal>
                        <h2 className="text-4xl md:text-5xl font-bold">Our Courses</h2>
                        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                            Start with Python for free, and get ready for what&apos;s next. Our curriculum is designed to make you a confident, job-ready developer.
                        </p>
                        <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 text-left">
                            {/* Card 1: C++ */}
                            <Card className="flex flex-col">
                                <CardHeader>
                                    <CardTitle className="text-2xl">C++</CardTitle>
                                    <CardDescription>For Performance & Systems</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <p className="text-4xl font-bold mb-4">Coming Soon</p>
                                    <ul className="space-y-2 text-muted-foreground">
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4 text-gray-400" /> Competitive Programming</li>
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4 text-gray-400" /> Game Development</li>
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4 text-gray-400" /> High-Frequency Trading</li>
                                    </ul>
                                </CardContent>
                                <CardFooter>
                                    <Button variant="outline" className="w-full" disabled>Notify Me</Button>
                                </CardFooter>
                            </Card>

                            {/* Card 2: Python (Highlighted) */}
                            <Card className="flex flex-col bg-primary text-primary-foreground border-2 border-primary ring-4 ring-primary/20 scale-105">
                                <CardHeader>
                                    <CardTitle className="text-2xl">Python</CardTitle>
                                    <CardDescription className="text-primary-foreground/80">For AI, Web, & Automation</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <p className="text-4xl font-bold mb-4">Free Forever</p>
                                    <ul className="space-y-2 text-primary-foreground/90">
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4" /> Personalized Roadmap</li>
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4" /> AI/ML & Data Science</li>
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4" /> Gamified Learning</li>
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4" /> University Leaderboards</li>
                                    </ul>
                                </CardContent>
                                <CardFooter>
                                    <Button variant="secondary" className="w-full" asChild>
                                        <Link href="/login">Start Learning Now</Link>
                                    </Button>
                                </CardFooter>
                            </Card>

                            {/* Card 3: DSA */}
                            <Card className="flex flex-col">
                                <CardHeader>
                                    <CardTitle className="text-2xl">Data Structures & Algo</CardTitle>
                                    <CardDescription>The Interview Foundation</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <p className="text-4xl font-bold mb-4">Coming Soon</p>
                                    <ul className="space-y-2 text-muted-foreground">
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4 text-gray-400" /> Crack FAANG Interviews</li>
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4 text-gray-400" /> Problem Solving Patterns</li>
                                        <li className="flex items-center gap-2"><Check className="h-4 w-4 text-gray-400" /> Time & Space Complexity</li>
                                    </ul>
                                </CardContent>
                                <CardFooter>
                                    <Button variant="outline" className="w-full" disabled>Notify Me</Button>
                                </CardFooter>
                            </Card>
                        </div>
                        <p className="mt-12 text-muted-foreground text-5xl">...and much more is on the way!</p>
                    </ScrollReveal>
                </section>
                {/* --- END OF UPDATED SECTION --- */}

{/* --- THIS IS THE UPDATED FEATURES SECTION --- */}
<section id="features" className="py-24">
  <div className="container mx-auto space-y-24">
    {/* Feature 1: Personalized Roadmap (Text Left, Image Right) */}
    <ScrollReveal>
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h3 className="text-5xl font-bold">Goodbye, Cookie-Cutter Courses.</h3>
          <p className="mt-4 text-muted-foreground">
            You don&apos;t read a dictionary to learn a language. Codita analyzes your goals to build a truly unique roadmap just for you.
          </p>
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

    {/* Feature 2: Leaderboard (Image Left, Text Right) */}
    <ScrollReveal>
      <div className="grid md:grid-cols-2 gap-12 items-center">
        {/* 👇 Image first (Left) */}
        <div className="bg-background p-4 rounded-lg shadow-lg border">
          <Image src="/leaderboard-visual.jpg" alt="University Leaderboard Visual" width={500} height={300} className="rounded-md w-full" />
        </div>

        {/* 👇 Text second (Right) */}
        <div>
          <h3 className="text-5xl font-bold">Compete Where It Matters</h3>
          <p className="mt-4 text-muted-foreground">
            See how you rank against peers from your own university. Climb the ranks, represent your college, and then take on the world on our global leaderboard.
          </p>
        </div>
      </div>
    </ScrollReveal>

    {/* Feature 3: Personalized Analytics (Text Left, Image Right) */}
    <ScrollReveal>
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h3 className="text-5xl font-bold">Personalized Analytics, Know Yourself</h3>
          <p className="mt-4 text-muted-foreground">
            Our analytics are not like a report card. Understand your strengths, identify your weaknesses, and intelligently focus your energy where it matters most.
          </p>
        </div>
        <div className="bg-background p-4 rounded-lg shadow-lg border">
          <Image src="/analytics-visual.png" alt="Personalized analytics dashboard" width={500} height={300} className="rounded-md w-full" />
        </div>
      </div>
    </ScrollReveal>
  </div>
</section>



                
                {/* Section 4: Final CTA */}
                <section className="py-24 text-center bg-muted/30">
                    <ScrollReveal>
                        <h2 className="text-5xl font-bold">Ready to Start Your Journey?</h2>
                        <div className="mt-8">
                            <Button size="lg" asChild>
                                <Link href="/login">Sign Up with Google</Link>
                            </Button>
                        </div>
                    </ScrollReveal>
                </section>
            </main>
            <Footer />
        </div>
    );
}
