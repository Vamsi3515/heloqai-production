// components/admin/BillingSection.tsx

import React from 'react';
import { CheckCircle, ChevronRight } from 'lucide-react';

// The main billing section
const BillingSection = () => {
  // Replace with your actual plan data
  const plan = {
    name: 'Elite Hiring Suite',
    status: 'Active',
    renewalDate: 'September 25, 2025',
    interviewsUsed: 1250,
    interviewsLimit: 4000,
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Plan & Billing</h1>
      <p className="mt-1 text-slate-600 dark:text-gray-400">View your current subscription and usage.</p>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Current Plan Card */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800 dark:text-gray-200 mb-4">Current Subscription</h2>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/20">
              <CheckCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="font-bold text-lg text-slate-900 dark:text-white">{plan.name}</p>
              <span className="inline-flex items-center rounded-md bg-green-100 dark:bg-green-900/30 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-300">
                {plan.status}
              </span>
            </div>
          </div>
          <div className="mt-6 border-t border-slate-200 dark:border-gray-800 pt-6 flex justify-between items-center">
            <div>
              <p className="text-sm text-slate-500 dark:text-gray-400">Next Renewal Date</p>
              <p className="font-semibold text-slate-900 dark:text-white">{plan.renewalDate}</p>
            </div>
            <button className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700">
              Request Upgrade
            </button>
          </div>
        </div>

        {/* Usage Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800 dark:text-gray-200 mb-4">Monthly Usage</h2>
          <p className="text-sm text-slate-500 dark:text-gray-400">Interviews Used</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{plan.interviewsUsed} <span className="text-lg font-medium text-slate-500 dark:text-gray-400">/ {plan.interviewsLimit}</span></p>
          <div className="mt-4 w-full bg-slate-200 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${(plan.interviewsUsed / plan.interviewsLimit) * 100}%` }}></div>
          </div>
        </div>
      </div>

       <div className="mt-10">
        <h5 className="text-2xl font-bold text-slate-900 dark:text-white">Payment History</h5>
        {/* Placeholder for a payment history table */}
        <div className="mt-4 rounded-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 flex items-center justify-center">
          <p className="text-slate-500 dark:text-gray-500">Payment history will be displayed here.</p>
        </div>
      </div>
    </div>
  );
};

export default BillingSection;