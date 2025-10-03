"use client";

import AdminLayout from '@/components/admin-components/AdminLayout';
import BillingSection from '@/components/admin-components/BillingSection';
import OverviewSection from '@/components/admin-components/OverviewSection';
import UserManagementSection from '@/components/admin-components/UserManagementSection';
import React, { useState } from 'react';

const AdminDashboardPage = () => {
  const [activeSection, setActiveSection] = useState('overview');

  const renderSection = () => {
    switch (activeSection) {
      case 'users':
        return <UserManagementSection />;
      case 'billing':
        return <BillingSection />;
      case 'overview':
      default:
        return <OverviewSection />;
    }
  };

  return (
    <AdminLayout activeSection={activeSection} setActiveSection={setActiveSection}>
      {renderSection()}
    </AdminLayout>
  );
};

export default AdminDashboardPage;