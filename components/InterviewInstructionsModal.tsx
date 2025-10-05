"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Mic, 
  Volume2, 
  MessageCircle, 
  Heart, 
  CheckCircle,
  X 
} from "lucide-react";

interface InterviewInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGotIt: () => void;
}

const InterviewInstructionsModal: React.FC<InterviewInstructionsModalProps> = ({
  isOpen,
  onClose,
  onGotIt,
}) => {
  const instructions = [
    {
      icon: <Volume2 className="h-6 w-6 text-blue-500" />,
      title: "Quiet Environment Required",
      description: "Find a quiet space free from background noise and distractions to ensure clear communication during your interview."
    },
    {
      icon: <Mic className="h-6 w-6 text-green-500" />,
      title: "Grant Microphone Access",
      description: "Allow microphone permissions when prompted and test that your microphone is working clearly before starting the interview."
    },
    {
      icon: <MessageCircle className="h-6 w-6 text-purple-500" />,
      title: "Speak Clearly & Confidently",
      description: "Answer questions clearly and at a moderate pace. Take your time to think before responding to interview questions."
    },
    {
      icon: <Heart className="h-6 w-6 text-red-500" />,
      title: "Professional Conduct",
      description: "Maintain professional language and demeanor throughout the interview. Treat this as a real job interview scenario."
    }
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8 mx-4 w-full max-w-sm sm:max-w-lg md:max-w-2xl lg:max-w-3xl xl:max-w-4xl 2xl:max-w-5xl max-h-[90vh] overflow-y-auto"
          style={{ width: 'min(95vw, max(400px, 60vw))' }}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          </button>

          {/* Header */}
          <div className="mb-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-blue-500 mb-4">
              <Mic className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Interview Instructions & Rules
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Please read these important guidelines before starting your interview
            </p>
          </div>

          {/* Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {instructions.map((instruction, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-800/70 transition-colors"
              >
                <div className="flex-shrink-0 mt-0.5">
                  {instruction.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base mb-1">
                    {instruction.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm leading-relaxed">
                    {instruction.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={onClose}
              className="px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium min-w-[120px]"
            >
              Cancel
            </button>
            <button
              onClick={onGotIt}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium transition-all duration-200 flex items-center justify-center gap-2 shadow-lg min-w-[120px]"
            >
              <CheckCircle className="h-4 w-4" />
              Got It!
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default InterviewInstructionsModal;