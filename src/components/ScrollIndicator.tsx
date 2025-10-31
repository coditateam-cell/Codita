'use client';

import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface ScrollIndicatorProps {
  className?: string;
}

export default function ScrollIndicator({ className = '' }: ScrollIndicatorProps) {
  const scrollToNextSection = () => {
    const nextSection = document.querySelector('#features');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <motion.div
      className={`flex flex-col items-center cursor-pointer group ${className}`}
      onClick={scrollToNextSection}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 2 }}
    >
      {/* Scroll Text */}
      <motion.p
        className="text-sm text-gray-400 mb-2 font-medium tracking-wide uppercase"
        animate={{ 
          opacity: [0.6, 1, 0.6],
          y: [0, -2, 0]
        }}
        transition={{ 
          duration: 2, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      >
        Scroll to explore
      </motion.p>
      
      {/* Animated Arrow */}
      <motion.div
        className="relative"
        animate={{ y: [0, 8, 0] }}
        transition={{ 
          duration: 1.5, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      >
        <ChevronDown 
          className="h-6 w-6 text-blue-400 group-hover:text-blue-300 transition-colors duration-300" 
        />
      </motion.div>
      
      {/* Animated Line */}
      <motion.div
        className="w-px bg-gradient-to-b from-blue-400 to-transparent mt-2"
        initial={{ height: 0 }}
        animate={{ height: 40 }}
        transition={{ 
          duration: 1.5, 
          delay: 0.5,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut"
        }}
      />
    </motion.div>
  );
}