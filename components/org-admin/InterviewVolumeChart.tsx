"use client";

import React from 'react';
import { useTheme } from 'next-themes';
import useSWR from 'swr';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Loader2 } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export const InterviewVolumeChart = () => {
  const { data, isLoading, error } = useSWR('/api/org-admin/charts/interview-volume', fetcher);
  const { theme, resolvedTheme } = useTheme();
  const activeTheme = resolvedTheme ?? theme;

  // Choose bar fill depending on active theme. Use white in dark mode for contrast.
  const barFill = activeTheme === 'dark' ? '#ffffff' : 'hsl(var(--primary))';

  if (isLoading) return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (error) return <div className="text-red-500 text-sm">Failed to load chart data.</div>;
  
  console.log('Interview Volume Data:', data);

  return (
    data && data.length > 0 ? (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
          <XAxis 
            dataKey="name" 
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: 'hsla(var(--primary), 0.1)' }}
            contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '0.5rem' }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
            formatter={(value: number) => [value, 'Interviews']}
          />
          <Bar
            dataKey="interviews"
            fill={barFill}
            stroke={barFill}
            strokeWidth={0}
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    ) : (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-sm text-slate-500">No interview data available.</p>
      </div>
    )
  );
};