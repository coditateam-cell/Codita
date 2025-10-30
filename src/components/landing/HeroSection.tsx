"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-28 pb-20 bg-white">
      <div className="container mx-auto grid md:grid-cols-2 gap-10 items-center relative z-[1]">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tight text-neutral-900"
          >
            Your Unfair Advantage: The Personalized Roadmap Built {" "}
            <span className="relative">
              <span className="text-[#3B82F6] drop-shadow-[0_0_18px_rgba(59,130,246,0.65)]">ONLY</span>
            </span>{" "}
            for You.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mt-6 text-lg text-neutral-600"
          >
            Instantly generate a tailored learning path and start compounding progress today.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-10"
          >
            <Button asChild size="lg" className="bg-[#3B82F6] hover:bg-[#2E6AD4] relative overflow-hidden">
              <Link href="/login" className="font-semibold">
                <span className="relative z-10">Start Your Personalized Path (It’s Free)</span>
                <span className="absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.35),transparent)]" />
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* Visual: pseudo-lottie using animated code -> path */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="relative aspect-[4/3] rounded-xl border bg-white/80 shadow-xl"
        >
          {/* Animated code block */}
          <div className="absolute inset-0 p-6 font-mono text-sm text-neutral-800">
            <div className="space-y-1 animate-codeflow">
              <div>def greet(name):</div>
              <div className="pl-4">return f&ldquo;Hello, {"{name}"}!&ldquo;</div>
              <div>user = &ldquo;Ava&ldquo;</div>
              <div>print(greet(user))</div>
            </div>
          </div>
          {/* Drawn roadmap lines */}
          <svg className="absolute inset-0" viewBox="0 0 800 600" aria-hidden>
            <g className="stroke-[#3B82F6]">
              <path className="animate-pathdraw" d="M80 500 C 200 480, 260 420, 320 360 S 460 260, 520 220 680 180, 720 140" fill="none" strokeWidth="4" strokeLinecap="round" />
              <circle cx="80" cy="500" r="6" fill="#3B82F6" className="animate-pulse-soft" />
              <circle cx="320" cy="360" r="6" fill="#3B82F6" className="animate-pulse-soft" />
              <circle cx="520" cy="220" r="6" fill="#3B82F6" className="animate-pulse-soft" />
              <circle cx="720" cy="140" r="8" fill="#3B82F6" className="animate-pulse-soft" />
            </g>
          </svg>
        </motion.div>
      </div>

      {/* soft gradient glow */}
      <div className="pointer-events-none absolute -top-32 right-0 h-80 w-80 rounded-full bg-[#3B82F6]/20 blur-3xl" />
    </section>
  );
}


