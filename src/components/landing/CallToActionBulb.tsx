"use client";

import { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CallToActionBulb() {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { amount: 0.8, once: true });

  useEffect(() => {
    if (!inView) return;
    // Trigger canvas pulse when fully glowing after 1.5s sequence
    const t = setTimeout(() => {
      window.dispatchEvent(new Event("globalCanvasPulse"));
    }, 1500);
    return () => clearTimeout(t);
  }, [inView]);

  return (
    <section className="py-24 bg-white">
      <div ref={ref} className="container mx-auto grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-4xl md:text-5xl font-bold">Ready to Code? Get Your Code Execution Superpower.</h2>
          <div className="mt-6">
            <Button asChild variant="outline" className="border-[#3B82F6] text-[#3B82F6] hover:bg-[#3B82F6]/10">
              <Link href="/test">View a Coding Challenge Demo</Link>
            </Button>
          </div>
        </div>
        <div className="relative h-72 flex items-center justify-center">
          {/* Bulb */}
          <motion.div
            initial={{ filter: "brightness(0.7)", opacity: 0.6 }}
            animate={inView ? {
              opacity: [0.5, 0.8, 1],
              filter: ["brightness(0.6)", "brightness(0.9)", "brightness(1)"],
              boxShadow: [
                "0 0 0 rgba(59,130,246,0)",
                "0 0 40px rgba(59,130,246,0.35)",
                "0 0 80px rgba(59,130,246,0.55)"
              ]
            } : undefined}
            transition={inView ? { duration: 1.6, times: [0, 0.3125, 0.9375] } : undefined}
            className="relative h-40 w-40 rounded-full bg-white border-2 border-[#3B82F6] shadow-[0_0_0_0_rgba(59,130,246,0)]"
            style={{ backgroundImage: "radial-gradient(circle at 50% 40%, #3B82F6 0%, #ffffff 60%)" }}
          >
            <div className="absolute -bottom-8 left-1/2 h-10 w-10 -translate-x-1/2 rounded-md border border-[#3B82F6] bg-white" />
          </motion.div>
          {/* Environment pulse halo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={inView ? { scale: [0.9, 1.1, 1.0], opacity: [0, 1, 0.6], boxShadow: ["0 0 0 rgba(59,130,246,0)", "0 0 120px rgba(59,130,246,0.35)", "0 0 80px rgba(59,130,246,0.25)"] , transition: { duration: 1.6 } } : undefined}
            className="pointer-events-none absolute h-52 w-52 rounded-full"
          />
        </div>
      </div>
    </section>
  );
}


