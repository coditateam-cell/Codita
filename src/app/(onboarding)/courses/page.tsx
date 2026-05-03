// src/app/(onboarding)/courses/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tables } from "@/types/supabase";
import { ArrowRight, BookOpen, Loader2, Sparkles, Star } from "lucide-react";
import { motion, AnimatePresence } from 'framer-motion';
import Particles from '@/components/Particles';
import ClickSpark from '@/components/ClickSpark';

// Define the type for the data we're fetching
type CareerPathWithSkills = Tables<"career_paths"> & {
  skill_modules: Array<{ id: string; name: string }>;
};

export default function CourseCatalogPage() {
  const [courses, setCourses] = useState<CareerPathWithSkills[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      // Fetch all career paths and their linked skill modules
      const { data, error } = await supabase
        .from("career_paths")
        .select(`
          id,
          title,
          description,
          path_type,
          is_featured,
          skill_modules ( id, name )
        `);

      if (error) {
        console.error("Error fetching course catalog:", error);
        setCourses([]);
      } else {
        setCourses(data as CareerPathWithSkills[]);
      }

      setIsLoading(false);
    }

    fetchData();
  }, [router]);

  const handleSelectCourse = (courseId: string) => {
    router.push(`/onboarding?pathId=${courseId}`);
  };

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
              <BookOpen className="h-12 w-12 text-blue-400" />
            </motion.div>
            <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
            <p className="text-slate-300 text-lg">Loading learning paths...</p>
          </motion.div>
        </div>
      </ClickSpark>
    );
  }

  if (courses.length === 0) {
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
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center relative z-10"
          >
            <BookOpen className="h-16 w-16 text-blue-400 mx-auto mb-4" />
            <p className="text-slate-300 text-lg">No courses are available at this time. Please check back later.</p>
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
          {['def learn():', 'import skills', 'class Career:', 'return success', 'async def grow():'].map((code, i) => (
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
          <div className="w-full max-w-6xl">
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
                  <BookOpen className="h-16 w-16 text-blue-400" />
                </motion.div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                  Choose Your Learning Path
                </h1>
                <p className="text-slate-300 text-xl max-w-2xl mx-auto">
                  Select a path to get started. You can always switch paths later from your dashboard.
                </p>
              </motion.div>

              {/* Courses Grid */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <AnimatePresence>
                  {courses.map((course, index) => (
                    <motion.div
                      key={course.id}
                      initial={{ opacity: 0, y: 30, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.6 + index * 0.1,
                        ease: 'easeOut'
                      }}
                      whileHover={{
                        scale: 1.05,
                        y: -10,
                        transition: { duration: 0.2 }
                      }}
                      className="group"
                    >
                      <Card className="h-full bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 hover:border-blue-400/60 transition-all duration-300 overflow-hidden relative">
                        {/* Featured badge */}
                        {course.is_featured && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.8 + index * 0.1 }}
                            className="absolute top-3 right-3 z-20"
                          >
                            <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-black px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                              <Star className="h-3 w-3" />
                              Featured
                            </div>
                          </motion.div>
                        )}

                        {/* Hover gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 via-blue-400/5 to-purple-400/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                        <CardHeader className={`relative z-10 ${course.is_featured ? 'pr-20' : ''}`}>
                          <CardTitle className="text-white group-hover:text-blue-100 transition-colors duration-300 text-xl">
                            {course.title}
                          </CardTitle>
                          <CardDescription className="text-slate-300 group-hover:text-slate-200 transition-colors duration-300 text-base leading-relaxed">
                            {course.description}
                          </CardDescription>

                          {/* Skill modules preview */}
                          {course.skill_modules && course.skill_modules.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-slate-700/50">
                              <p className="text-sm text-slate-400 mb-2">You&apos;ll learn:</p>
                              <div className="flex flex-wrap gap-2">
                                {course.skill_modules.slice(0, 3).map((module) => (
                                  <span
                                    key={module.id}
                                    className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-md text-xs border border-blue-500/30"
                                  >
                                    {module.name}
                                  </span>
                                ))}
                                {course.skill_modules.length > 3 && (
                                  <span className="px-2 py-1 bg-slate-700/50 text-slate-400 rounded-md text-xs">
                                    +{course.skill_modules.length - 3} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </CardHeader>

                        <CardFooter className="relative z-10 mt-auto">
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full"
                          >
                            <Button
                              onClick={() => handleSelectCourse(course.id)}
                              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg shadow-blue-500/25 relative overflow-hidden group/btn"
                            >
                              <motion.div
                                className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover/btn:opacity-20 transition-opacity duration-300"
                              />
                              <div className="flex items-center justify-center relative z-10">
                                Start This Path
                                <motion.div
                                  animate={{ x: [0, 3, 0] }}
                                  transition={{ duration: 1.5, repeat: Infinity }}
                                >
                                  <ArrowRight className="ml-2 h-4 w-4" />
                                </motion.div>
                              </div>
                            </Button>
                          </motion.div>
                        </CardFooter>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>

              {/* Footer note */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 + courses.length * 0.1 }}
                className="mt-12 text-center"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 backdrop-blur-sm border border-slate-600/30 rounded-full">
                  <Sparkles className="h-4 w-4 text-blue-400" />
                  <p className="text-slate-300 text-sm">
                    Don&apos;t worry - you can change your path anytime from your dashboard
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </ClickSpark>
  );
}