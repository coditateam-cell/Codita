import { motion } from 'framer-motion';

type PrimaryGoal = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i';

interface Props {
  onSelect: (goal: PrimaryGoal) => void;
}

const goalOptions = [
  { id: 'a', icon: '📖', text: 'Learn Python as a complete skill', color: 'from-blue-400 to-indigo-400' },
  { id: 'b', icon: '💼', text: 'Prepare for interviews / job tests', color: 'from-indigo-400 to-purple-400' },
  { id: 'c', icon: '🤖', text: 'Use Python for AI/ML/Data Science', color: 'from-purple-400 to-pink-400' },
  { id: 'd', icon: '🧑‍🎓', text: 'Revise for exams', color: 'from-pink-400 to-rose-400' },
  { id: 'e', icon: '⚙️', text: 'Automate tasks / scripting', color: 'from-rose-400 to-orange-400' },
  { id: 'f', icon: '🌐', text: 'Use Python for Web Development', color: 'from-orange-400 to-yellow-400' },
  { id: 'g', icon: '🏗️', text: 'Data Engineering', color: 'from-yellow-400 to-green-400' },
  { id: 'h', icon: '🛡️', text: 'Cybersecurity', color: 'from-green-400 to-teal-400' },
  { id: 'i', icon: '🎮', text: 'Game Development', color: 'from-teal-400 to-cyan-400' },
];

export default function PrimaryGoalStep({ onSelect }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {goalOptions.map((option, index) => (
        <motion.button
          key={option.id}
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            duration: 0.5, 
            delay: index * 0.08,
            ease: 'easeOut'
          }}
          whileHover={{ 
            scale: 1.02, 
            y: -5,
            transition: { duration: 0.2 }
          }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect(option.id as PrimaryGoal)}
          className="group relative p-6 bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl text-left hover:border-purple-400/70 hover:bg-slate-800/50 transition-all duration-300 overflow-hidden shadow-2xl hover:shadow-purple-500/20"
        >
          {/* Gradient background on hover */}
          <div className={`absolute inset-0 bg-gradient-to-br ${option.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl`} />
          
          {/* Content */}
          <div className="relative z-10 flex items-center gap-5">
            <motion.div
              className="flex-shrink-0 w-14 h-14 bg-slate-800/50 rounded-xl flex items-center justify-center group-hover:bg-slate-700/50 transition-all duration-300"
              whileHover={{ scale: 1.1, rotate: -5 }}
              transition={{ duration: 0.2 }}
            >
              <span className="text-2xl">{option.icon}</span>
            </motion.div>
            <span className="text-white font-semibold text-lg group-hover:text-purple-100 transition-colors duration-300">
              {option.text}
            </span>
          </div>

          {/* Enhanced glow effect */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/0 via-purple-500/10 to-pink-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Animated border */}
          <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-purple-400/30 transition-all duration-300" />
        </motion.button>
      ))}
    </div>
  );
}