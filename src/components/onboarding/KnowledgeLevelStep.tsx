import { motion } from 'framer-motion';

type KnowledgeLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface Props {
  onSelect: (level: KnowledgeLevel) => void;
}

const knowledgeOptions = [
  { id: 1, icon: '🍼', text: "I've never coded before", color: 'from-green-400 to-blue-400' },
  { id: 2, icon: '👶', text: 'I know coding basics, but not Python', color: 'from-blue-400 to-cyan-400' },
  { id: 3, icon: '🐍', text: "I've just started Python", color: 'from-cyan-400 to-teal-400' },
  { id: 4, icon: '🔑', text: 'I know Python basics', color: 'from-teal-400 to-green-400' },
  { id: 5, icon: '⚡', text: 'Intermediate', color: 'from-yellow-400 to-orange-400' },
  { id: 6, icon: '🚀', text: 'Advanced', color: 'from-orange-400 to-red-400' },
  { id: 7, icon: '🏆', text: 'Expert', color: 'from-red-400 to-pink-400' },
  { id: 8, icon: '🥇', text: 'Master', color: 'from-pink-400 to-purple-400' },
];

export default function KnowledgeLevelStep({ onSelect }: Props) {
  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent mb-3">
          What is your current Python knowledge?
        </h2>
        <p className="text-slate-400 text-lg">
          Choose the level that best describes your experience
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {knowledgeOptions.map((option, index) => (
          <motion.button
            key={option.id}
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              duration: 0.5, 
              delay: index * 0.1,
              ease: 'easeOut'
            }}
            whileHover={{ 
              scale: 1.02, 
              y: -5,
              transition: { duration: 0.2 }
            }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(option.id as KnowledgeLevel)}
            className="group relative p-6 bg-black/40 backdrop-blur-xl border border-slate-700/40 rounded-2xl text-left hover:border-blue-400/70 hover:bg-black/60 transition-all duration-300 overflow-hidden shadow-2xl hover:shadow-blue-500/30"
          >
            {/* Gradient background on hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${option.color} opacity-0 group-hover:opacity-15 transition-opacity duration-300 rounded-2xl`} />
            
            {/* Dark overlay for better text contrast */}
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300 rounded-2xl" />
            
            {/* Content */}
            <div className="relative z-10 flex items-center gap-5">
              <motion.div
                className="flex-shrink-0 w-14 h-14 bg-slate-800/50 rounded-xl flex items-center justify-center group-hover:bg-slate-700/50 transition-all duration-300"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-2xl">{option.icon}</span>
              </motion.div>
              <span className="text-white font-semibold text-lg group-hover:text-blue-100 transition-colors duration-300">
                {option.text}
              </span>
            </div>

            {/* Enhanced glow effect */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Animated border */}
            <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-blue-400/40 transition-all duration-300" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}