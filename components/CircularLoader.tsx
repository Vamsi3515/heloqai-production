import React from 'react';

const CircularLoader: React.FC = () => {
  return (
    <div className="w-6 h-6 border-3 border-gray-30 border-t-yellow-500 rounded-full animate-spin" />
  );
};

export default CircularLoader;