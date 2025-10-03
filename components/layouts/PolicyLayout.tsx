"use client";

import React from 'react';

interface PolicyLayoutProps {
  title: string;
  children: React.ReactNode;
}

export const PolicyLayout = ({ title, children }: PolicyLayoutProps) => {
  return (
    <div className="bg-slate-50 dark:bg-gray-950 min-h-screen py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-900 p-8 sm:p-10 rounded-2xl shadow-sm border border-slate-200 dark:border-gray-800">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{title}</h1>
          <div className="mt-8 text-slate-600 dark:text-gray-300 space-y-6 leading-relaxed">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};