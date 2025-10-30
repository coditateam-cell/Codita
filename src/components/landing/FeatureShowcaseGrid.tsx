"use client";

import { motion } from "framer-motion";
import { Flame, BrainCircuit, BarChart3 } from "lucide-react";
import { useState, useEffect } from "react";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function FeatureShowcaseGrid() {
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-5xl font-bold text-center"
        >
          Mastery, Engineered
        </motion.h2>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
          className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {/* Streak */}
          <motion.div variants={item} whileHover={{ rotateX: 6, rotateY: -6, z: 20 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="group relative rounded-2xl border bg-white p-6 shadow-sm will-change-transform">
            <div className="flex items-center gap-3">
              <Flame className="h-6 w-6 text-[#3B82F6] animate-flicker-soft" />
              <div className="text-xl font-semibold">The Unstoppable Streak</div>
            </div>
            <div className="mt-2 text-sm text-neutral-600">The Science of Habit-Building.</div>
            <div className="mt-6 font-mono text-3xl">
              <AnimatedCounter to={128} />
              <span className="ml-2 text-sm font-sans text-neutral-500">days</span>
            </div>
          </motion.div>

          {/* AI Personalization */}
          <motion.div variants={item} whileHover={{ rotateX: 6, rotateY: 6, z: 20 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="relative rounded-2xl border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <BrainCircuit className="h-6 w-6 text-[#3B82F6]" />
              <div className="text-xl font-semibold">AI-Powered Personalization</div>
            </div>
            <div className="mt-2 text-sm text-neutral-600">Your Path, No Filler.</div>
            <div className="mt-6 rounded-lg border bg-neutral-50 p-4">
              <div className="text-xs text-neutral-500">Onboarding Wizard → Path</div>
              <svg viewBox="0 0 600 220" className="mt-2 w-full">
                <g fill="none" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round">
                  <path className="animate-pathdraw" d="M30 180 C 140 170, 180 140, 210 120 S 300 70, 360 80 520 120, 570 70" />
                  <circle cx="30" cy="180" r="5" className="animate-pulse-soft" fill="#3B82F6" />
                  <circle cx="210" cy="120" r="5" className="animate-pulse-soft" fill="#3B82F6" />
                  <circle cx="360" cy="80" r="5" className="animate-pulse-soft" fill="#3B82F6" />
                  <circle cx="570" cy="70" r="6" className="animate-pulse-soft" fill="#3B82F6" />
                </g>
              </svg>
            </div>
          </motion.div>

          {/* Know Your Weakness */}
          <motion.div variants={item} whileHover={{ rotateX: -6, rotateY: 0, z: 20 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="relative rounded-2xl border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-6 w-6 text-[#3B82F6]" />
              <div className="text-xl font-semibold">Know Your Weakness</div>
            </div>
            <div className="mt-2 text-sm text-neutral-600">Confidence Built on Data.</div>
            <Heatmap />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function AnimatedCounter({ to }: { to: number }) {
  const [count, setCount] = useState(0);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    if (!isInView) return;

    const duration = 1200; // 1.2 seconds
    const steps = 60; // 60 fps
    const increment = to / steps;
    const stepDuration = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const newValue = Math.min(Math.round(increment * currentStep), to);
      setCount(newValue);

      if (currentStep >= steps) {
        clearInterval(timer);
        setCount(to); // Ensure we end at exactly the target value
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [isInView, to]);

  return (
    <motion.span
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: 0.3 }}
      onViewportEnter={() => setIsInView(true)}
    >
      {count}
    </motion.span>
  );
}

function Heatmap() {
  const rows = 5;
  const cols = 9;
  const values = Array.from({ length: rows * cols }, () => Math.random());
  return (
    <div className="mt-6 grid grid-cols-9 gap-1">
      {values.map((v, i) => {
        const hue = 140 - v * 60; // green → orange
        return (
          <div
            key={i}
            className="aspect-square rounded-sm animate-heatpulse"
            style={{ backgroundColor: `hsl(${hue} 70% 65%)` }}
          />
        );
      })}
    </div>
  );
}


