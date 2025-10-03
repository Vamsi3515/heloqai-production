import React from 'react';
import { motion } from 'framer-motion';
import { Building, Users, BarChart, IndianRupee, Loader2 } from 'lucide-react';
import EloquaiLogo from './EloquaiLogo';
import useSWR from 'swr';
import { RevenueChart } from './RevenueChart';

const fetcher = (url: string) => fetch(url).then(res => res.json());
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

const SuperAdminOverview = () => {

  const { data: stats, isLoading, error } = useSWR('/api/super-admin/overview-stats', fetcher);

  if (isLoading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  if (error) return <div>Failed to load overview data.</div>;

  // Format the numbers for display
  const formattedRevenue = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(stats.totalRevenue || 0);
  const formattedInterviews = new Intl.NumberFormat('en-IN').format(stats.interviewsConsumed || 0);

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Super Admin Overview</h1>
      <p className="mt-1 text-slate-600 dark:text-gray-400">High-level metrics for the entire HeloqAI platform.</p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Organisations" value={stats.totalOrgs?.toString() || '0'} icon={<Building className="text-purple-600 dark:text-purple-400" />} delay={0.1} />
        <StatCard title="Active Subscriptions" value={stats.activeOrgs?.toString() || '0'} icon={<Users className="text-purple-600 dark:text-purple-400" />} delay={0.2} />
        <StatCard title="Total Revenue" value={formattedRevenue} icon={<IndianRupee className="text-purple-600 dark:text-purple-400" />} delay={0.3} />
        <StatCard title="Interviews Consumed" value={formattedInterviews} icon={<BarChart className="text-purple-600 dark:text-purple-400" />} delay={0.4} />
      </div>

            <div className="mt-10">
        <h5 className="text-2xl font-bold text-slate-900 dark:text-white">Revenue Summary</h5>
        <div className="mt-4 h-80 rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
          {/* 👈 2. Replace the placeholder with the new chart component */}
          <RevenueChart />
        </div>
      </div>
    </div>
  );
};

export default SuperAdminOverview;