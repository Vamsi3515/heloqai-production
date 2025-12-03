"use client";

import React from 'react';
import { motion } from 'framer-motion';
// Ensure these imports point to your local UI components
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Users, FileText, Briefcase, BarChart3, TrendingUp } from "lucide-react";
import { OverviewProps } from "@/types"; 
import { InterviewVolumeChart } from "./InterviewVolumeChart"; // Check path

// 1. Reusable StatCard - USING SEMANTIC CLASSES (The Fix)
const StatCard = ({ title, value, subtext, icon, delay, trend }: { title: string; value: string; subtext?: string; icon: React.ReactNode, delay: number, trend?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    // FIX: Replaced 'bg-white' with 'bg-card' and 'border-slate-200' with 'border-border'
    className="rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all duration-200"
  >
    <div className="flex items-start justify-between">
      <div>
        {/* FIX: Replaced 'text-slate-500' with 'text-muted-foreground' */}
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {/* FIX: Replaced 'text-slate-900' with 'text-card-foreground' */}
        <h3 className="mt-2 text-2xl font-bold text-card-foreground">{value}</h3>
        {subtext && <p className="mt-1 text-xs text-muted-foreground">{subtext}</p>}
      </div>
      {/* FIX: Use primary color with opacity for the icon background */}
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
    </div>
    {trend && (
      <div className="mt-4 flex items-center text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <TrendingUp className="mr-1 h-3 w-3" />
        {trend}
      </div>
    )}
  </motion.div>
);

export const DashboardOverview = (props: OverviewProps) => {
  const { 
    planName, 
    interviewsUsed, 
    interviewsLimit, 
    usersCount, 
    usersLimit, 
    endDate, 
    interviewsThisMonth, 
    monthlyChangePercentage, 
    recentInterviews 
  } = props;

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Overview</h1>
        <p className="mt-1 text-muted-foreground">Here's what's happening in your organization.</p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Quota Usage" 
          value={`${interviewsUsed} / ${interviewsLimit}`} 
          subtext="Interviews conducted"
          icon={<FileText size={24} />} 
          delay={0.1} 
        />
        <StatCard 
          title="Active Users" 
          value={`${usersCount} / ${usersLimit}`} 
          subtext="Seats occupied"
          icon={<Users size={24} />} 
          delay={0.2} 
        />
        <StatCard 
          title="Current Plan" 
          value={planName} 
          subtext={endDate ? `Renews ${new Date(endDate).toLocaleDateString()}` : "Status: Pending"}
          icon={<Briefcase size={24} />} 
          delay={0.3} 
        />
        <StatCard 
          title="Monthly Activity" 
          value={`+${interviewsThisMonth}`} 
          subtext="Interviews this month"
          trend={monthlyChangePercentage >= 0 ? `+${monthlyChangePercentage}% from last month` : `${monthlyChangePercentage}% from last month`}
          icon={<BarChart3 size={24} />} 
          delay={0.4} 
        />
      </div>

      {/* Charts and Activity Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chart Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="lg:col-span-2"
        >
          <Card className="h-full shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Interview Volume</CardTitle>
              <CardDescription>Daily interview trends for the last 30 days.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] w-full">
                <InterviewVolumeChart />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Card className="h-full shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Recent Activity</CardTitle>
              <CardDescription>Latest completed sessions.</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border">
                    <TableHead className="pl-6">Candidate</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentInterviews.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                        No recent activity found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentInterviews.map((interview) => (
                      <TableRow key={interview.id} className="hover:bg-muted/50 border-border">
                        <TableCell className="pl-6 font-medium text-card-foreground">{interview.candidate}</TableCell>
                        <TableCell className="text-muted-foreground">{interview.date}</TableCell>
                        <TableCell className="text-right pr-6">
                          <Badge variant={interview.status === 'Completed' ? 'default' : 'secondary'} className="font-normal">
                            {interview.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};