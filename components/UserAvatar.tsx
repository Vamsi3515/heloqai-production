// components/UserAvatar.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@clerk/nextjs'; // To access user's profile picture and name

interface UserAvatarProps {
  isSpeaking: boolean;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ isSpeaking }) => {
  const { user } = useUser(); // Get user data from Clerk

  // Get user's initials for fallback avatar
  const userInitials = user?.firstName ? user.firstName.charAt(0).toUpperCase() : (user?.username ? user.username.charAt(0).toUpperCase() : 'U');

  return (
    <motion.div
      className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-purple-800 to-purple-900 rounded-2xl shadow-xl border border-purple-700/50 flex-1 min-w-[130px] sm:min-w-[200px] max-h-[500px] max-lg:h-auto aspect-square transition-all duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-purple-600 flex items-center justify-center overflow-hidden shadow-inner-lg">
        {user?.imageUrl ? (
          <img
            src={user.imageUrl}
            alt={user?.firstName || 'User'}
            className="w-full h-full object-cover rounded-full"
            onError={(e) => {
              // Fallback to initials if image fails to load
              e.currentTarget.onerror = null; // Prevent infinite loop
              e.currentTarget.src = `https://placehold.co/128x128/6B46C1/FFFFFF?text=${userInitials}`;
            }}
          />
        ) : (
          <div className="text-white text-4xl sm:text-5xl font-bold">
            {userInitials}
          </div>
        )}
        {/* Speaking indicator (subtle pulse) */}
        {isSpeaking && (
          <motion.div
            className="absolute inset-0 rounded-full bg-purple-400 opacity-70"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.8, 1.2, 0.8], opacity: [0, 0.7, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </div>
      <p className="mt-4 text-lg sm:text-xl font-semibold text-white text-center">
        {user?.firstName || user?.username || 'You'}
      </p>
      <p className="text-gray-400 text-sm sm:text-base mt-1">You</p>
    </motion.div>
  );
};

export default UserAvatar;