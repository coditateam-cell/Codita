"use client";

import { motion } from "framer-motion";
import Image from "next/image";

const logos = [
  { src: "/next.svg", alt: "Next.js" },
  { src: "/vercel.svg", alt: "Vercel" },
  { src: "/logo.png", alt: "Codita" },
  { src: "/globe.svg", alt: "Globe" },
  { src: "/window.svg", alt: "Window" },
];

export default function SocialProofStrip() {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto">
        <h3 className="text-center text-neutral-500 text-sm tracking-wider">The Developer Community&apos;s Choice.</h3>
        <div className="relative mt-6 overflow-hidden">
          <motion.div
            className="flex gap-12 items-center"
            animate={{ x: [0, -600] }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          >
            {[...logos, ...logos].map((l, i) => (
              <div key={i} className="h-10 w-auto opacity-80">
                <Image src={l.src} alt={l.alt} width={120} height={40} className="h-10 w-auto object-contain" />
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}


