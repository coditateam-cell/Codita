// src/app/(onboarding)/view-roadmap/page.tsx (Enhanced with Landing Page Aesthetic)
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRight, Map, BookOpen, Sparkles, CheckCircle, ArrowLeft } from 'lucide-react';
import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Particles from '@/components/Particles';
import Image from 'next/image';

type Topic = { id: string; title: string; category: string; order_number: number; };
 // Define the actual shape returned by the Supabase query
// Define the actual shape returned by the Supabase query more accurately
type UserRoadmapQueryResult = {
  topics: Topic | null;
};
type GroupedRoadmap = Record<string, { topics: Topic[], order_number: number }>;

export default function ViewRoadmapPage() {
  const [groupedRoadmap, setGroupedRoadmap] = useState<GroupedRoadmap | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push('/login');

      const { data: userRoadmap, error } = await supabase
        .from('user_roadmap_topics')
        .select(`topics (id, title, category, order_number)`)
        .eq('user_id', user.id)
        .order('sequence', { ascending: true });

      if (error) {
        console.error('Error fetching roadmap:', error);
        setIsLoading(false);
        return;
      }

      console.log('[View Roadmap Page] Raw userRoadmap:', JSON.stringify(userRoadmap, null, 2));

      // Ensure userRoadmap is treated as the correct array type before reducing
   // FIX: Adjust reduce logic to handle topics being an array
      const groups = (userRoadmap as unknown as UserRoadmapQueryResult[] | null)?.reduce((acc, item: UserRoadmapQueryResult) => {
        // Check if topics array exists and has at least one item
        const topic = item.topics; // Get the first topic from the array
         if (topic) {
          const category = topic.category;
          if (!acc[category]) {
            acc[category] = { topics: [], order_number: topic.order_number };
          }
          acc[category].topics.push(topic);
        }
         return acc;
      }, {} as GroupedRoadmap);

      if (groups) {
     setGroupedRoadmap(groups);
      } else {
        setGroupedRoadmap(null); // Or {} if appropriate
      }
      // FIX: Set loading false after processing
      setIsLoading(false);
    }
    fetchData();
  }, [router]);

  const mainTopics = groupedRoadmap
    ? Object.keys(groupedRoadmap).sort((a, b) => groupedRoadmap[a].order_number - groupedRoadmap[b].order_number)
    : [];

  if (isLoading) {
    return (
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
            <Map className="h-12 w-12 text-blue-400" />
          </motion.div>
          <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
          <p className="text-slate-300 text-lg">Building your personalized roadmap...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-black text-white overflow-hidden relative">
      <Toaster richColors />
      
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
        {['def roadmap():', 'import learning', 'class Journey:', 'return success', 'async def master():'].map((code, i) => (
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
                <Map className="h-16 w-16 text-blue-400" />
              </motion.div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                Your Personalized Roadmap
              </h1>
              <p className="text-slate-300 text-xl max-w-2xl mx-auto">
                This is the custom learning path we&apos;ve built just for you. Let&apos;s get started!
              </p>
            </motion.div>

            {/* Roadmap Container */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-black/40 backdrop-blur-xl border border-slate-700/40 rounded-2xl p-8 shadow-2xl"
            >
              <div className="space-y-6">
                {mainTopics.map((category, index) => (
                  <motion.div
                    key={category}
                    initial={{ opacity: 0, x: -30, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ 
                      duration: 0.5, 
                      delay: 0.6 + index * 0.1,
                      ease: 'easeOut'
                    }}
                    whileHover={{ 
                      scale: 1.02, 
                      x: 10,
                      transition: { duration: 0.2 }
                    }}
                    className="group relative p-6 bg-slate-900/50 backdrop-blur-sm border border-slate-600/30 rounded-xl hover:border-blue-400/60 hover:bg-slate-800/50 transition-all duration-300 overflow-hidden"
                  >
                    {/* Gradient background on hover */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-blue-400/10 to-purple-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                    
                    {/* Content */}
                    <div className="relative z-10 flex items-center gap-6">
                      <motion.div
                        className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg"
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ duration: 0.2 }}
                      >
                        {index + 1}
                      </motion.div>
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-white group-hover:text-blue-100 transition-colors duration-300 mb-2">
                          {category}
                        </h2>
                        <div className="flex items-center gap-2 text-slate-300 group-hover:text-slate-200 transition-colors duration-300">
                          <BookOpen className="h-4 w-4" />
                          <span>Contains {groupedRoadmap![category].topics.length} sub-topics</span>
                        </div>
                      </div>
                      <motion.div
                        className="text-slate-500 group-hover:text-blue-400 transition-colors duration-300"
                        whileHover={{ x: 5 }}
                        transition={{ duration: 0.2 }}
                      >
                        <CheckCircle className="h-6 w-6" />
                      </motion.div>
                    </div>

                    {/* Enhanced border glow */}
                    <div className="absolute inset-0 rounded-xl border border-transparent group-hover:border-blue-400/30 transition-all duration-300" />
                  </motion.div>
                ))}
              </div>

              {/* Footer Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 + mainTopics.length * 0.1 }}
                className="mt-12 pt-8 border-t border-slate-700/50 text-center"
              >
                <p className="text-slate-400 mb-6 text-lg">
                  You can always customize this later from the &apos;Roadmap&apos; tab in your dashboard.
                </p>
                <motion.div
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-block"
                >
                  <Button 
                    asChild 
                    size="lg"
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-2xl shadow-blue-500/25 px-8 py-4 text-lg relative overflow-hidden group"
                  >
                    <Link href="/set-schedule" className="flex items-center relative z-10">
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                      />
                      Continue to Set Your Schedule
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
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}