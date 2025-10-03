// components/admin/OverviewSection.tsx

import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Users, Clock } from 'lucide-react';

// A simple card component for displaying stats
const StatCard = ({ title, value, icon, delay }: { title: string; value: string; icon: React.ReactNode, delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm"
  >
    <div className="flex items-center gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/20">
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
      </div>
    </div>
  </motion.div>
);

// The main overview section
const OverviewSection = () => {
  // Replace with your actual data fetching logic
  const stats = {
    interviewsConducted: 125,
    activeUsers: 180,
    totalUsers: 200,
    avgDuration: '12 mins',
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Overview</h1>
      <p className="mt-1 text-slate-600 dark:text-gray-400">A summary of your organization's activity.</p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Interviews This Month" value={stats.interviewsConducted.toString()} icon={<BarChart className="text-purple-600 dark:text-purple-400" />} delay={0.1} />
        <StatCard title="Active Users" value={`${stats.activeUsers} / ${stats.totalUsers}`} icon={<Users className="text-purple-600 dark:text-purple-400" />} delay={0.2} />
        <StatCard title="Avg. Interview Duration" value={stats.avgDuration} icon={<Clock className="text-purple-600 dark:text-purple-400" />} delay={0.3} />
        {/* Add more StatCards as needed */}
      </div>

      <div className="mt-10">
        <h5 className="text-2xl font-bold text-slate-900 dark:text-white">Recent Usage</h5>
        {/* Placeholder for a chart or table of recent activity */}
        <div className="mt-4 h-64 rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 flex items-center justify-center">
          <p className="text-slate-500 dark:text-gray-500">Usage chart will be displayed here.</p>
        </div>
      </div>
    </div>
  );
};

export default OverviewSection;