// src/components/landing/HeroVisual.tsx (Corrected)
'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react'; // 1. Import useState and useEffect

const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;':,./<>?";

// Define a type for the data to keep it clean
type AnimatedChar = {
  id: number;
  char: string;
  style: {
    top: string;
    left: string;
    fontSize: string;
  };
  transition: {
    duration: number;
    repeat: number; // This will be Infinity
    delay: number;
  };
};

export default function HeroVisual() {
    const [animatedChars, setAnimatedChars] = useState<AnimatedChar[]>([]);

    // 2. This effect runs only on the client, after the initial render.
    useEffect(() => {
        const chars: AnimatedChar[] = Array.from({ length: 100 }).map((_, i) => ({
            id: i,
            char: characters[Math.floor(Math.random() * characters.length)],
            style: {
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                fontSize: `${Math.random() * 24 + 8}px`,
            },
            transition: {
                duration: Math.random() * 5 + 5,
                repeat: Infinity,
                delay: Math.random() * 5,
            },
        }));
        setAnimatedChars(chars);
    }, []); // The empty array ensures this runs only once on mount.

    return (
        <div className="absolute inset-0 z-0 overflow-hidden bg-background">
            <div className="absolute inset-0 opacity-10 dark:opacity-20">
                {/* 3. Render the characters from state */}
                {animatedChars.map((item) => (
                    <motion.span
                        key={item.id}
                        className="absolute text-primary/50"
                        style={item.style}
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 20, opacity: [0, 1, 0] }}
                        transition={item.transition}
                    >
                        {item.char}
                    </motion.span>
                ))}
            </div>
        </div>
    );
}