// src/app/page.tsx (Enhanced with Advanced Animations & Dark Theme)
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import ScrollReveal from '@/components/landing/ScrollReveal';
import { ArrowRight, CheckCircle, Check, Sparkles, Code, Zap, Target, Trophy, BarChart3 } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import SimpleParticles from '@/components/SimpleParticles';
import SplitText from "@/components/SplitText";
import ClickSpark from '../components/ClickSpark';
import TextType from '../components/TextType';
import Particles from '@/components/Particles';
import ScrollIndicator from '@/components/ScrollIndicator';

// Floating particles component
function FloatingParticles() {
    const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });
    const [isClient, setIsClient] = useState(false);
    const particles = Array.from({ length: 50 }, (_, i) => i);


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
                // Use particle index to create consistent but varied positions
                const seedX = (particle * 123.456) % 1;
                const seedY = (particle * 789.012) % 1;
                const seedDuration = (particle * 345.678) % 1;

                return (

                    <motion.div
                        key={particle}
                        className="absolute w-1 h-1 bg-blue-400/30 rounded-full"
                        initial={{
                            x: seedX * dimensions.width,
                            y: seedY * dimensions.height,
                        }}
                        animate={{
                            x: [(seedX * dimensions.width), ((seedX + 0.3) % 1) * dimensions.width, seedX * dimensions.width],
                            y: [(seedY * dimensions.height), ((seedY + 0.3) % 1) * dimensions.height, seedY * dimensions.height],
                        }}
                        transition={{
                            duration: 15 + seedDuration * 10,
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

// Animated background grid
function AnimatedGrid() {
    return (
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
    );
}

// Enhanced header with animations
function LandingHeader() {
    const [user, setUser] = useState<User | null>(null);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const supabase = createClient();
        const fetchUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUser(data.user);
        };
        fetchUser();

        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <motion.header
            className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-4 transition-all duration-300 ${isScrolled ? 'bg-black/90 backdrop-blur-md border-b border-white/10' : 'bg-transparent'
                }`}
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
        >
            <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
            >
                <Link href="/" className="flex items-center gap-2 font-bold text-xl">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    >
                        <Image src="/logo.png" alt="Codita Logo" width={40} height={40} className="rounded-lg" />
                    </motion.div>
                    <span className="text-4xl font-black tracking-wide bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent" style={{ fontFamily: 'system-ui, -apple-system, sans-serif', fontWeight: '900', letterSpacing: '0.05em' }}>
                        Codita
                    </span>
                </Link>
            </motion.div>
            <div className="flex items-center gap-4">
                <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
                    {['Features', 'Dashboard'].map((item, index) => (
                        <motion.div
                            key={item}
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 + 0.3 }}
                        >
                            <Link
                                href={item === 'Features' ? '#features' : '/leaderboard'}
                                className="text-gray-300 hover:text-blue-400 transition-colors relative group"
                            >
                                {item}
                                <motion.div
                                    className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-400 group-hover:w-full transition-all duration-300"
                                />
                            </Link>
                        </motion.div>
                    ))}
                </nav>
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <Button
                        asChild
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 shadow-lg shadow-blue-500/25"
                    >
                        <Link href={user ? "/dashboard" : "/login"}>
                            {user ? "Go to Dashboard" : "Get Started"}
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </motion.div>
            </div>
        </motion.header>
    );
}

// The main Landing Page component
export default function LandingPage() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: containerRef });
    const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
    const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });

    const handleAnimationComplete = () => {
        console.log('All letters have animated!');
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            setDimensions({ width: window.innerWidth, height: window.innerHeight });

            const handleResize = () => {
                setDimensions({ width: window.innerWidth, height: window.innerHeight });
            };

            window.addEventListener('resize', handleResize);
            return () => window.removeEventListener('resize', handleResize);
        }
    }, []);

    return (
        <ClickSpark
            sparkColor='#9000ffff'
            sparkSize={20}
            sparkRadius={20}
            sparkCount={8}
            duration={400}
        >
            <div ref={containerRef} className="flex flex-col min-h-screen bg-black text-white overflow-x-hidden">
                <AnimatedGrid />
                <FloatingParticles />
                <LandingHeader />

                {/* Scroll Progress Indicator - positioned below header */}
                <motion.div
                    className="fixed top-[72px] left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 origin-left z-40"
                    style={{ scaleX: scrollYProgress }}
                    initial={{ scaleX: 0 }}
                />

                <main className="flex-1 pt-15 relative">
                    {/* Enhanced Hero Section */}
                    <section className="relative h-screen w-full overflow-hidden">
                        {/* Animated background elements */}
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/20 to-pink-900/20"
                            animate={{
                                background: [
                                    "linear-gradient(45deg, rgba(59, 130, 246, 0.2), rgba(147, 51, 234, 0.2), rgba(236, 72, 153, 0.2))",
                                    "linear-gradient(225deg, rgba(236, 72, 153, 0.2), rgba(59, 130, 246, 0.2), rgba(147, 51, 234, 0.2))",
                                    "linear-gradient(45deg, rgba(59, 130, 246, 0.2), rgba(147, 51, 234, 0.2), rgba(236, 72, 153, 0.2))",
                                ],
                            }}
                            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                        />

                        {/* Hero image with parallax */}
                        <motion.div
                            className="absolute top-0 right-0 h-full w-3/4"
                            style={{ y }}
                        >
                            <div className="relative h-full w-full">
                                <Image
                                    src="/hero-image.png"
                                    alt="A developer focused on their code"
                                    fill
                                    className="object-cover opacity-80"
                                    priority
                                />
                                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-black/20 to-black/80" />
                            </div>
                        </motion.div>

                        {/* Floating code elements */}
                        <div className="absolute inset-0 pointer-events-none">
                            {[...Array(6)].map((_, i) => {
                                // Use index to create consistent but varied positions
                                const seedX = (i * 0.17 + 0.1) % 1;
                                const seedY = (i * 0.23 + 0.15) % 1;
                                const seedDuration = 8 + (i * 1.5);

                                return (
                                    <motion.div
                                        key={i}
                                        className="absolute text-blue-400/30 font-mono text-sm"
                                        initial={{
                                            x: seedX * dimensions.width,
                                            y: seedY * dimensions.height,
                                            opacity: 0
                                        }}
                                        animate={{
                                            x: [
                                                seedX * dimensions.width,
                                                ((seedX + 0.2) % 1) * dimensions.width,
                                                seedX * dimensions.width
                                            ],
                                            y: [
                                                seedY * dimensions.height,
                                                ((seedY + 0.15) % 1) * dimensions.height,
                                                seedY * dimensions.height
                                            ],
                                            opacity: [0, 1, 0],
                                        }}
                                        transition={{
                                            duration: seedDuration,
                                            repeat: Infinity,
                                            delay: i * 2,
                                            ease: "easeInOut",
                                        }}
                                    >
                                        {['def learn():', 'import success', 'while coding:', 'return mastery', 'class Developer:', 'async def grow():'][i]}
                                    </motion.div>
                                );
                            })}
                        </div>

                        <div className="relative z-10 h-full flex flex-col justify-center items-start p-8 lg:p-12 w-full md:w-1/2">
                            {/* Animated logo */}
                            <motion.div
                                initial={{ opacity: 0, y: 50, scale: 0.8 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 1, delay: 0.2, type: "spring", stiffness: 100 }}
                                className="flex items-center justify-center gap-3 mb-10"
                            >
                                <motion.div
                                    animate={{
                                        rotate: [0, 360],
                                        scale: [1, 1.1, 1],
                                    }}
                                    transition={{
                                        rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                                        scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                                    }}
                                >
                                    <Image src="/logo.png" alt="Codita Logo" width={75} height={75} className="rounded-lg shadow-2xl shadow-blue-500/50" />
                                </motion.div>
                                <motion.span
                                    className="text-6xl font-black tracking-wide bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
                                    animate={{
                                        backgroundPosition: ['0%', '100%', '0%'],
                                    }}
                                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                    style={{ backgroundSize: '200% 200%', fontFamily: 'system-ui, -apple-system, sans-serif', fontWeight: '900', letterSpacing: '0.05em' }}
                                >
                                    Codita
                                </motion.span>
                            </motion.div>

                            {/* Enhanced title with typewriter effect */}
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 1, delay: 0.5 }}
                                className="max-w-xl"
                            >
                                <div className="relative mb-6">
                                    <TextType
                                        text={["Stop Learning Code. Start Mastering It."]}
                                        className="text-5xl lg:text-7xl font-extrabold tracking-tight text-white drop-shadow-lg"
                                        typingSpeed={75}
                                        pauseDuration={1500}
                                        showCursor={true}
                                        cursorCharacter="|"
                                        cursorClassName="text-blue-400"
                                        loop={false}
                                        startOnVisible={true}
                                    />
                                </div>

                                <motion.p
                                    className="mt-6 text-lg text-gray-300 md:w-3/4"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 1.2 }}
                                >
                                    Your personalized, gamified path to becoming a Python pro, faster than you thought possible.
                                </motion.p>

                                {/* Enhanced CTA button */}
                                <motion.div
                                    className="mt-8"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 1.5 }}
                                >
                                    <motion.div
                                        whileHover={{ scale: 1.05, y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="inline-block"
                                    >
                                        <Button
                                            size="lg"
                                            asChild
                                            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-2xl shadow-blue-500/50 px-8 py-4 text-lg relative overflow-hidden group"
                                        >
                                            <Link href="/login" className="flex items-center relative z-10">
                                                <motion.div
                                                    className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                                                />
                                                <Sparkles className="mr-2 h-5 w-5" />
                                                Get Started for Free
                                                <motion.div
                                                    animate={{ x: [0, 5, 0] }}
                                                    transition={{ duration: 1.5, repeat: Infinity }}
                                                >
                                                    <ArrowRight className="ml-2 h-5 w-5" />
                                                </motion.div>
                                            </Link>
                                        </Button>
                                    </motion.div>
                                </motion.div>

                                {/* Floating stats */}
                                <motion.div
                                    className="mt-12 flex gap-8"
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 1.8 }}
                                >
                                    {[
                                        { number: "10K+", label: "Students" },
                                        { number: "95%", label: "Success Rate" },
                                        { number: "24/7", label: "Support" }
                                    ].map((stat, index) => (
                                        <motion.div
                                            key={stat.label}
                                            className="text-center"
                                            whileHover={{ scale: 1.1, y: -5 }}
                                            transition={{ type: "spring", stiffness: 300 }}
                                        >
                                            <div className="text-2xl font-bold text-blue-400">{stat.number}</div>
                                            <div className="text-sm text-gray-400">{stat.label}</div>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            </motion.div>
                        </div>

                        {/* Scroll Indicator */}
                        <ScrollIndicator className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20" />
                    </section>

                    {/* --- THIS IS THE UPDATED SECTION --- */}

                    <section className="relative py-24 text-center overflow-hidden">
                        {/* Background Particles - Same as Features Section */}
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                zIndex: 0,
                                width: '100%',
                                height: '100%',
                            }}
                        >
                            <Particles
                                particleColors={['#0061FF', '#7F00FF']}
                                particleCount={200}
                                particleSpread={10}
                                speed={0.1}
                                particleBaseSize={250}
                                moveParticlesOnHover={true}
                                alphaParticles={false}
                                disableRotation={false}
                            />
                        </div>

                        <div className="relative z-10">
                            <ScrollReveal>
                                <motion.h2
                                    className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent"
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                    viewport={{ once: true }}
                                >
                                    Our Courses
                                </motion.h2>
                                <motion.p
                                    className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto"
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                                    viewport={{ once: true }}
                                >
                                    Start with Python for free, and get ready for what&apos;s next. Our curriculum is designed to make you a confident, job-ready developer.
                                </motion.p>
                                <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 text-left">
                                    {/* Card 1: C++ */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                        transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                                        viewport={{ once: true }}
                                        whileHover={{ y: -10, scale: 1.02 }}
                                        className="h-full"
                                    >
                                        <Card className="flex flex-col h-full bg-slate-800/70 border-slate-600/50 backdrop-blur-sm hover:bg-slate-700/70 transition-all duration-300">
                                            <CardHeader>
                                                <motion.div
                                                    initial={{ opacity: 0, x: -20 }}
                                                    whileInView={{ opacity: 1, x: 0 }}
                                                    transition={{ duration: 0.5, delay: 0.3 }}
                                                    viewport={{ once: true }}
                                                >
                                                    <CardTitle className="text-2xl text-white font-bold">C++</CardTitle>
                                                    <CardDescription className="text-slate-300">For Performance & Systems</CardDescription>
                                                </motion.div>
                                            </CardHeader>
                                            <CardContent className="flex-grow">
                                                <motion.p
                                                    className="text-4xl font-bold mb-4 text-slate-300"
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    whileInView={{ opacity: 1, scale: 1 }}
                                                    transition={{ duration: 0.5, delay: 0.4 }}
                                                    viewport={{ once: true }}
                                                >
                                                    Coming Soon
                                                </motion.p>
                                                <ul className="space-y-2 text-slate-300">
                                                    {['Competitive Programming', 'Game Development', 'High-Frequency Trading'].map((item, index) => (
                                                        <motion.li
                                                            key={item}
                                                            className="flex items-center gap-2"
                                                            initial={{ opacity: 0, x: -20 }}
                                                            whileInView={{ opacity: 1, x: 0 }}
                                                            transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                                                            viewport={{ once: true }}
                                                        >
                                                            <Check className="h-4 w-4 text-slate-400" /> {item}
                                                        </motion.li>
                                                    ))}
                                                </ul>
                                            </CardContent>
                                            <CardFooter>
                                                <motion.div
                                                    className="w-full"
                                                    initial={{ opacity: 0, y: 20 }}
                                                    whileInView={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.5, delay: 0.8 }}
                                                    viewport={{ once: true }}
                                                >
                                                    <Button variant="outline" className="w-full border-slate-500 text-slate-300 hover:bg-slate-600 hover:text-white" disabled>Notify Me</Button>
                                                </motion.div>
                                            </CardFooter>
                                        </Card>
                                    </motion.div>

                                    {/* Card 2: Python (Highlighted) */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                                        whileInView={{ opacity: 1, y: 0, scale: 1.05 }}
                                        transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                                        viewport={{ once: true }}
                                        whileHover={{ y: -15, scale: 1.08 }}
                                        className="h-full"
                                    >
                                        <Card className="flex flex-col h-full bg-gradient-to-br from-blue-600 to-purple-600 text-white border-2 border-blue-400 ring-4 ring-blue-400/20 shadow-2xl shadow-blue-500/25">
                                            <CardHeader>
                                                <motion.div
                                                    initial={{ opacity: 0, x: -20 }}
                                                    whileInView={{ opacity: 1, x: 0 }}
                                                    transition={{ duration: 0.5, delay: 0.4 }}
                                                    viewport={{ once: true }}
                                                >
                                                    <CardTitle className="text-2xl font-bold">Python</CardTitle>
                                                    <CardDescription className="text-blue-100">For AI, Web, & Automation</CardDescription>
                                                </motion.div>
                                            </CardHeader>
                                            <CardContent className="flex-grow">
                                                <motion.p
                                                    className="text-4xl font-bold mb-4 bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent"
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    whileInView={{ opacity: 1, scale: 1 }}
                                                    transition={{ duration: 0.5, delay: 0.5 }}
                                                    viewport={{ once: true }}
                                                    animate={{
                                                        backgroundPosition: ['0%', '100%', '0%'],
                                                    }}
                                                    style={{ backgroundSize: '200% 200%' }}
                                                >
                                                    Free Forever
                                                </motion.p>
                                                <ul className="space-y-2 text-blue-50">
                                                    {['Personalized Roadmap', 'AI/ML & Data Science', 'Gamified Learning', 'University Leaderboards'].map((item, index) => (
                                                        <motion.li
                                                            key={item}
                                                            className="flex items-center gap-2"
                                                            initial={{ opacity: 0, x: -20 }}
                                                            whileInView={{ opacity: 1, x: 0 }}
                                                            transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                                                            viewport={{ once: true }}
                                                            whileHover={{ x: 5 }}
                                                        >
                                                            <Check className="h-4 w-4 text-green-300" /> {item}
                                                        </motion.li>
                                                    ))}
                                                </ul>
                                            </CardContent>
                                            <CardFooter>
                                                <motion.div
                                                    className="w-full"
                                                    initial={{ opacity: 0, y: 20 }}
                                                    whileInView={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.5, delay: 1.0 }}
                                                    viewport={{ once: true }}
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                >
                                                    <Button variant="secondary" className="w-full bg-white text-blue-600 hover:bg-blue-50 font-semibold shadow-lg" asChild>
                                                        <Link href="/login">
                                                            <motion.span
                                                                animate={{ x: [0, 2, 0] }}
                                                                transition={{ duration: 2, repeat: Infinity }}
                                                            >
                                                                Start Learning Now
                                                            </motion.span>
                                                        </Link>
                                                    </Button>
                                                </motion.div>
                                            </CardFooter>
                                        </Card>
                                    </motion.div>

                                    {/* Card 3: DSA */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                        transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
                                        viewport={{ once: true }}
                                        whileHover={{ y: -10, scale: 1.02 }}
                                        className="h-full"
                                    >
                                        <Card className="flex flex-col h-full bg-slate-800/70 border-slate-600/50 backdrop-blur-sm hover:bg-slate-700/70 transition-all duration-300">
                                            <CardHeader>
                                                <motion.div
                                                    initial={{ opacity: 0, x: -20 }}
                                                    whileInView={{ opacity: 1, x: 0 }}
                                                    transition={{ duration: 0.5, delay: 0.5 }}
                                                    viewport={{ once: true }}
                                                >
                                                    <CardTitle className="text-2xl text-white font-bold">Data Structures & Algo</CardTitle>
                                                    <CardDescription className="text-slate-300">The Interview Foundation</CardDescription>
                                                </motion.div>
                                            </CardHeader>
                                            <CardContent className="flex-grow">
                                                <motion.p
                                                    className="text-4xl font-bold mb-4 text-slate-300"
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    whileInView={{ opacity: 1, scale: 1 }}
                                                    transition={{ duration: 0.5, delay: 0.6 }}
                                                    viewport={{ once: true }}
                                                >
                                                    Coming Soon
                                                </motion.p>
                                                <ul className="space-y-2 text-slate-300">
                                                    {['Crack FAANG Interviews', 'Problem Solving Patterns', 'Time & Space Complexity'].map((item, index) => (
                                                        <motion.li
                                                            key={item}
                                                            className="flex items-center gap-2"
                                                            initial={{ opacity: 0, x: -20 }}
                                                            whileInView={{ opacity: 1, x: 0 }}
                                                            transition={{ duration: 0.4, delay: 0.7 + index * 0.1 }}
                                                            viewport={{ once: true }}
                                                        >
                                                            <Check className="h-4 w-4 text-slate-400" /> {item}
                                                        </motion.li>
                                                    ))}
                                                </ul>
                                            </CardContent>
                                            <CardFooter>
                                                <motion.div
                                                    className="w-full"
                                                    initial={{ opacity: 0, y: 20 }}
                                                    whileInView={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.5, delay: 1.0 }}
                                                    viewport={{ once: true }}
                                                >
                                                    <Button variant="outline" className="w-full border-slate-500 text-slate-300 hover:bg-slate-600 hover:text-white" disabled>Notify Me</Button>
                                                </motion.div>
                                            </CardFooter>
                                        </Card>
                                    </motion.div>
                                </div>
                                <motion.p
                                    className="mt-12 text-slate-300 text-3xl md:text-5xl font-light"
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: 1.2 }}
                                    viewport={{ once: true }}
                                >
                                    <motion.span
                                        animate={{
                                            backgroundPosition: ['0%', '100%', '0%'],
                                        }}
                                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                                        className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
                                        style={{ backgroundSize: '200% 200%' }}
                                    >
                                        ...and much more is on the way!
                                    </motion.span>
                                </motion.p>
                            </ScrollReveal>
                        </div>
                    </section>
                    {/* --- END OF UPDATED SECTION --- */}

                    {/* --- FEATURES SECTION WITH BACKGROUND PARTICLES --- */}
                    <section id="features" className="relative py-24 overflow-hidden">
                        {/* Background Particles */}
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0, // top: 0, right: 0, bottom: 0, left: 0
                                zIndex: 0,
                                width: '100%',
                                height: '100%',
                            }}
                        >
                            <Particles
                                particleColors={['#0061FF', '#7F00FF']}
                                particleCount={200}
                                particleSpread={10}
                                speed={0.1}
                                particleBaseSize={250}
                                moveParticlesOnHover={true}
                                alphaParticles={false}
                                disableRotation={false}
                            />
                        </div>

                        {/* Foreground Content */}
                        <div className="container mx-auto space-y-24 relative z-10">
                            {/* Feature 1 */}
                            <ScrollReveal>
                                <div className="grid md:grid-cols-2 gap-12 items-center">
                                    <div>
                                        <motion.h3
                                            className="text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent"
                                            initial={{ opacity: 0, x: -50 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.8, ease: "easeOut" }}
                                            viewport={{ once: true }}
                                        >
                                            Goodbye, Cookie-Cutter Courses.
                                        </motion.h3>
                                        <motion.p
                                            className="mt-4 text-slate-300 text-lg"
                                            initial={{ opacity: 0, x: -30 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                                            viewport={{ once: true }}
                                        >
                                            You don&apos;t read a dictionary to learn a language. Codita analyzes your goals to build a truly unique roadmap just for you.
                                        </motion.p>
                                        <ul className="mt-6 space-y-2">
                                            {['Personalized Path Generation', 'Adaptable to Your Pace', 'Focus on Your Goals'].map((item, index) => (
                                                <motion.li
                                                    key={item}
                                                    className="flex items-center gap-2"
                                                    initial={{ opacity: 0, x: -20 }}
                                                    whileInView={{ opacity: 1, x: 0 }}
                                                    transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                                                    viewport={{ once: true }}
                                                    whileHover={{ x: 5, scale: 1.02 }}
                                                >
                                                    <CheckCircle className="h-5 w-5 text-green-400" />
                                                    <span className="text-slate-200">{item}</span>
                                                </motion.li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="bg-background p-4 rounded-lg shadow-lg border">
                                        <Image
                                            src="/roadmap-visual.jpg"
                                            alt="Personalized learning path visual"
                                            width={500}
                                            height={300}
                                            className="rounded-md w-full"
                                        />
                                    </div>
                                </div>
                            </ScrollReveal>

                            {/* Feature 2 */}
                            <ScrollReveal>
                                <div className="grid md:grid-cols-2 gap-12 items-center">
                                    <motion.div
                                        className="bg-slate-800/50 p-4 rounded-lg shadow-lg border border-slate-600/50 backdrop-blur-sm"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.6, ease: "easeOut" }}
                                        viewport={{ once: true }}
                                        whileHover={{ scale: 1.02, y: -5 }}
                                    >
                                        <Image
                                            src="/leaderboard-visual.jpg"
                                            alt="University Leaderboard Visual"
                                            width={500}
                                            height={300}
                                            className="rounded-md w-full"
                                        />
                                    </motion.div>

                                    <div>
                                        <motion.h3
                                            className="text-5xl font-bold bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent"
                                            initial={{ opacity: 0, x: 50 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.8, ease: "easeOut" }}
                                            viewport={{ once: true }}
                                        >
                                            Compete Where It Matters
                                        </motion.h3>
                                        <motion.p
                                            className="mt-4 text-slate-300 text-lg"
                                            initial={{ opacity: 0, x: 30 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                                            viewport={{ once: true }}
                                        >
                                            See how you rank against peers from your own university. Climb the ranks, represent your college, and then take on the world on our global leaderboard.
                                        </motion.p>
                                    </div>
                                </div>
                            </ScrollReveal>

                            {/* Feature 3 */}
                            <ScrollReveal>
                                <div className="grid md:grid-cols-2 gap-12 items-center">
                                    <div>
                                        <motion.h3
                                            className="text-5xl font-bold bg-gradient-to-r from-white via-green-100 to-blue-100 bg-clip-text text-transparent"
                                            initial={{ opacity: 0, x: -50 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.8, ease: "easeOut" }}
                                            viewport={{ once: true }}
                                        >
                                            Personalized Analytics, Know Yourself
                                        </motion.h3>
                                        <motion.p
                                            className="mt-4 text-slate-300 text-lg"
                                            initial={{ opacity: 0, x: -30 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                                            viewport={{ once: true }}
                                        >
                                            Our analytics are not like a report card. Understand your strengths, identify your weaknesses, and intelligently focus your energy where it matters most.
                                        </motion.p>
                                    </div>
                                    <motion.div
                                        className="bg-slate-800/50 p-4 rounded-lg shadow-lg border border-slate-600/50 backdrop-blur-sm"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
                                        viewport={{ once: true }}
                                        whileHover={{ scale: 1.02, y: -5 }}
                                    >
                                        <Image
                                            src="/analytics-visual.png"
                                            alt="Personalized analytics dashboard"
                                            width={500}
                                            height={300}
                                            className="rounded-md w-full"
                                        />
                                    </motion.div>
                                </div>
                            </ScrollReveal>
                        </div>
                    </section>





                    {/* Section 4: Final CTA */}
                    <section className="relative py-24 text-center overflow-hidden">
                        {/* Background Particles - Same as Features Section */}
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                zIndex: 0,
                                width: '100%',
                                height: '100%',
                            }}
                        >
                            <Particles
                                particleColors={['#0061FF', '#7F00FF']}
                                particleCount={200}
                                particleSpread={10}
                                speed={0.1}
                                particleBaseSize={250}
                                moveParticlesOnHover={true}
                                alphaParticles={false}
                                disableRotation={false}
                            />
                        </div>

                        <div className="relative z-10">
                            <ScrollReveal>
                                <motion.h2
                                    className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
                                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                    viewport={{ once: true }}
                                    animate={{
                                        backgroundPosition: ['0%', '100%', '0%'],
                                    }}
                                    style={{ backgroundSize: '200% 200%' }}
                                >
                                    Ready to Start Your Journey?
                                </motion.h2>

                                <motion.div
                                    className="mt-4 mb-8"
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.3 }}
                                    viewport={{ once: true }}
                                >
                                    <motion.p
                                        className="text-xl text-slate-300 max-w-2xl mx-auto"
                                        animate={{ opacity: [0.7, 1, 0.7] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                    >
                                        Join thousands of students already mastering Python
                                    </motion.p>
                                </motion.div>

                                <motion.div
                                    className="mt-8"
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.5 }}
                                    viewport={{ once: true }}
                                >
                                    <motion.div
                                        whileHover={{ scale: 1.05, y: -5 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="inline-block"
                                    >
                                        <Button
                                            size="lg"
                                            asChild
                                            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-2xl shadow-blue-500/50 px-10 py-5 text-xl relative overflow-hidden group"
                                        >
                                            <Link href="/login" className="flex items-center relative z-10">
                                                <motion.div
                                                    className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                                                />
                                                <motion.div
                                                    animate={{ rotate: [0, 360] }}
                                                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                                >
                                                    <Sparkles className="mr-3 h-6 w-6" />
                                                </motion.div>
                                                <motion.span
                                                    animate={{
                                                        textShadow: [
                                                            "0 0 0px rgba(255,255,255,0)",
                                                            "0 0 10px rgba(255,255,255,0.5)",
                                                            "0 0 0px rgba(255,255,255,0)"
                                                        ]
                                                    }}
                                                    transition={{ duration: 2, repeat: Infinity }}
                                                >
                                                    Sign Up with Google
                                                </motion.span>
                                                <motion.div
                                                    animate={{ x: [0, 8, 0] }}
                                                    transition={{ duration: 1.5, repeat: Infinity }}
                                                >
                                                    <ArrowRight className="ml-3 h-6 w-6" />
                                                </motion.div>
                                            </Link>
                                        </Button>
                                    </motion.div>
                                </motion.div>
                            </ScrollReveal>
                        </div>
                    </section>
                </main>
                <Footer />
            </div>
        </ClickSpark>
    );
}