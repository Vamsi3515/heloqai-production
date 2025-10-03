"use client";

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import useSWR from 'swr';
import { useSuperAdminData } from '@/hooks/use-super-admin-data';
import SuperAdminOrgs from '@/components/super-admin/SuperAdminOrgs';
import { BillingSection } from '@/components/super-admin/BillingSection';
import { SupportSection } from '@/components/super-admin/SupportSection';
import SuperAdminOverview from '@/components/super-admin/SuperAdminOveriew';
import SuperAdminLayout from '@/components/super-admin/SuperAdminLayout';

const fetcher = (url: string) => fetch(url).then(res => res.json());

const SuperAdminDashboardPage = () => {
  const [activeSection, setActiveSection] = useState('overview');
  
  // Use the real-time hook for the organisations list
  const { superAdminData: orgData, isLoading: isOrgsLoading, error: orgsError } = useSuperAdminData();
  
  const renderSection = () => {
    // Show loader if either data source is loading
    if (isOrgsLoading) {
      return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    // Show error if either hook fails
    if (orgsError) return <div>Error loading data.</div>;
    if (!orgData) return <div>No data available.</div>;

    switch (activeSection) {
      case 'organisations':
        return <SuperAdminOrgs />;
      case 'billing':
        return <BillingSection />;
      case 'support':
        return <SupportSection />;
      case 'overview':
      default:
        return <SuperAdminOverview />;
    }
  };

  return (
    <SuperAdminLayout activeSection={activeSection} setActiveSection={setActiveSection}>
      {renderSection()}
    </SuperAdminLayout>
  );
};

export default SuperAdminDashboardPage;