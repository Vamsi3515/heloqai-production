'use client';

import { motion } from 'framer-motion';
import { Mosaic } from 'react-loading-indicators';

const AppLoader = () => {
  const containerVariants = {
    start: {
      transition: {
        staggerChildren: 0.1,
      },
    },
    end: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const dotVariants = {
    start: {
      y: '0%',
    },
    end: {
      y: '100%',
    },
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/1 backdrop-blur-md">
      {/* <motion.div
        className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-600"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [1, 0.8, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <span className="text-4xl font-bold text-white">E</span>
      </motion.div>

      <motion.div
        className="mt-8 flex w-40 justify-around"
        variants={containerVariants}
        initial="start"
        animate="end"
      >
        <motion.span
          className="block h-3 w-3 rounded-full bg-white"
          variants={dotVariants}
          transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        />
        <motion.span
          className="block h-3 w-3 rounded-full bg-white"
          variants={dotVariants}
          transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut', delay: 0.2 }}
        />
        <motion.span
          className="block h-3 w-3 rounded-full bg-white"
          variants={dotVariants}
          transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut', delay: 0.4 }}
        />
      </motion.div> */}

      {/* <motion.p
        className="mt-4 text-lg font-semibold text-white"
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
      >
        
      </motion.p> */}

      <Mosaic color="#9E8BF9" size="medium" text="" textColor="" />
    </div>
  );
};

export default AppLoader;