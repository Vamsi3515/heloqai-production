"use client"

import React from 'react';
import { useUser, UserButton } from '@clerk/nextjs';
import { LayoutDashboard, Building, CreditCard, Wrench, Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import EloquaiLogo from './EloquaiLogo';
import ToggleSwitch from './ToggleSwitch';

const SuperAdminLayout = ({ children, activeSection, setActiveSection }: { children: React.ReactNode; activeSection: string; setActiveSection: (section: string) => void; }) => {
  const { user } = useUser();

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'organisations', label: 'Organisations', icon: Building },
    { id: 'billing', label: 'Payments & Billing', icon: CreditCard },
    { id: 'support', label: 'Support Tools', icon: Wrench },
  ];

  return (
    <div className="flex min-h-screen w-full bg-slate-100 dark:bg-gray-950">
      {/* Sidebar Navigation */}
      <aside className="w-64 flex-shrink-0 bg-white dark:bg-gray-900 border-r border-slate-200 dark:border-gray-800 p-6 hidden md:flex flex-col">
        <Link href="/super-admin/dashboard" className="mb-4">
          <div>
            <EloquaiLogo />
          </div>
        </Link>
        <p className="text-xs text-slate-500 dark:text-gray-500 border-t border-slate-200 dark:border-gray-700 pt-2 mb-8">Super Admin</p>
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeSection === item.id
                  ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                  : 'text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-800'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="flex items-center justify-between h-16 px-6 border-b border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex-shrink-0">
          <div> {/* Can add breadcrumbs here later */} </div>
          <div className="flex items-center gap-4">
            <ToggleSwitch />
            <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-800">
              <Bell size={20} className="text-slate-600 dark:text-gray-400" />
            </button>
            <div className="flex items-center gap-2">
              <UserButton afterSignOutUrl="/" />
              <span className="text-sm font-medium text-slate-700 dark:text-gray-300 hidden sm:inline">{user?.fullName}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="admin-theme flex-1 p-6 lg:p-10 overflow-y-auto">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default SuperAdminLayout;