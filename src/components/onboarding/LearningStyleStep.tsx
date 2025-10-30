// src/components/onboarding/LearningStyleStep.tsx (Enhanced with Landing Page Aesthetic)
import { motion } from 'framer-motion';

interface Props {
  onSelect: (style: string) => void;
}

const styleOptions = [
  {
    id: 'step-by-step',
    title: 'Step-by-Step',
    description: 'Simple, beginner-friendly explanations with lots of examples.',
    icon: '🪜',
    color: 'from-green-400 to-emerald-400',
  },
  {
    id: 'in-depth',
    title: 'In-Depth & Detailed',
    description: 'For mastering concepts. Explores edge cases and best practices.',
    icon: '🔍',
    color: 'from-blue-400 to-indigo-400',
  },
  {
    id: 'concise',
    title: 'Concise & To-the-Point',
    description: 'Code-first with little theory, ideal for revision.',
    icon: '⚡',
    color: 'from-yellow-400 to-orange-400',
  },
  {
    id: 'hands-on',
    title: 'Hands-On & Challenge-Based',
    description: 'Minimum theory, maximum practice, and learning through tasks.',
    icon: '🛠️',
    color: 'from-purple-400 to-pink-400',
  },
];

export default function LearningStyleStep({ onSelect }: Props) {
  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent mb-3">
          How do you prefer to learn?
        </h2>
        <p className="text-slate-400 text-lg">
          Choose the learning style that works best for you
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-6">
        {styleOptions.map((option, index) => (
          <motion.button
            key={option.id}
            initial={{ opacity: 0, x: -30, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ 
              duration: 0.5, 
              delay: index * 0.1,
              ease: 'easeOut'
            }}
            whileHover={{ 
              scale: 1.02, 
              x: 10,
              transition: { duration: 0.2 }
            }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(option.id)}
            className="group relative p-8 bg-black/40 backdrop-blur-xl border border-slate-700/40 rounded-2xl text-left hover:border-blue-400/70 hover:bg-black/60 transition-all duration-300 overflow-hidden shadow-2xl hover:shadow-blue-500/30"
          >
            {/* Gradient background on hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${option.color} opacity-0 group-hover:opacity-15 transition-opacity duration-300 rounded-2xl`} />
            
            {/* Dark overlay for better text contrast */}
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300 rounded-2xl" />
            
            {/* Content */}
            <div className="relative z-10">
              <div className="flex items-start gap-6">
                <motion.div
                  className="flex-shrink-0 w-16 h-16 bg-slate-800/50 rounded-xl flex items-center justify-center group-hover:bg-slate-700/50 transition-all duration-300"
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="text-3xl">{option.icon}</span>
                </motion.div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white group-hover:text-blue-100 transition-colors duration-300 mb-3">
                    {option.title}
                  </h3>
                  <p className="text-slate-300 group-hover:text-slate-200 transition-colors duration-300 leading-relaxed text-lg">
                    {option.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Enhanced glow effect */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Animated border */}
            <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-blue-400/40 transition-all duration-300" />
            
            {/* Animated arrow */}
            <motion.div 
              className="absolute right-8 top-1/2 transform -translate-y-1/2 text-slate-600 group-hover:text-blue-400 transition-colors duration-300"
              initial={{ x: -10, opacity: 0 }}
              whileHover={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </motion.div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}