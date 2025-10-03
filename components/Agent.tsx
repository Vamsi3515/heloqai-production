// components/Agent.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { SparklesIcon } from 'lucide-react';

interface AgentProps {
  isSpeaking: boolean;
}

const Agent: React.FC<AgentProps> = ({ isSpeaking }) => {
  return (
    <motion.div
      className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-xl border border-gray-700/50 flex-1 min-w-[130px] sm:min-w-[200px] max-h-[500px] max-lg:h-auto aspect-square transition-all duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-indigo-600 flex items-center justify-center overflow-hidden shadow-inner-lg">
        {/* Abstract AI Icon using Lucide React */}
        <SparklesIcon className="w-12 h-12 sm:w-16 sm:h-16 text-white" />

        {/* Speaking indicator (subtle pulse) */}
        {isSpeaking && (
          <motion.div
            className="absolute inset-0 rounded-full bg-indigo-400 opacity-70"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.8, 1.2, 0.8], opacity: [0, 0.7, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </div>
      <p className="mt-4 text-lg sm:text-xl font-semibold text-white text-center">AI Interviewer</p>
      <p className="text-gray-400 text-sm sm:text-base mt-1">HeloqAI</p>
    </motion.div>
  );
};

export default Agent;