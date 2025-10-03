"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { useRealtimeOrgData } from "@/hooks/use-realtime-org-data";
import { OverviewProps } from "@/types";
import { DashboardOverview } from "@/components/org-admin/DashboardOverview";
import UserManagement from "@/components/org-admin/UserManagement";
import { BillingPage } from "@/components/org-admin/BillingPage";
import ReportsPage from "@/components/org-admin/ReportsPage";
import OrgAdminLayout from "@/components/org-admin/OrgAdminLayout";

const DashboardLoading = () => (
  <div className="flex items-center justify-center h-96">
    <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
  </div>
);

export default function OrganisationAdminDashboardPage() {
  const [activeSection, setActiveSection] = useState("overview");
  const { dashboardData, isLoading, error } = useRealtimeOrgData();

  const renderActiveSection = () => {
    if (isLoading) return <DashboardLoading />;
    if (error) return <div>Error: {error.message}</div>;
    if (!dashboardData) return <div>Organisation data not available.</div>;

    // Construct props for each component from the single data source
    const overviewProps: OverviewProps = {
      planName: dashboardData.activePlan.planName,
      pendingAmount:
        dashboardData.activePlan.planStatus === "pending"
          ? dashboardData.activePlan.pendingAmount
          : 0,

      // These now come directly from your hook's real-time queries
      interviewsUsed: dashboardData.interviewsUsed || 0,
      usersCount: dashboardData.usersCount || 0,
      interviewsThisMonth: dashboardData.interviewsThisMonth || 0,
      recentInterviews: dashboardData.recentInterviews || [],

      // These limits come from the organisation's document
      interviewsLimit: dashboardData.activePlan.features?.maxInterviews || 0,
      usersLimit: dashboardData.activePlan.features?.maxUsers || 0,

      // Monthly change would need to be calculated separately or added to the hook
      monthlyChangePercentage: 0, // Placeholder for now
      endDate: dashboardData.activePlan.endDate,
    };

    // Note: We are also preparing props for other components now
    const billingProps = {
      ...dashboardData.activePlan,
      paymentHistory: dashboardData.payment || [],
    };

    // You'll need to fetch user details separately or pass IDs
    const usersProps = {
      users: dashboardData.users || [],
      pendingAmount: overviewProps.pendingAmount,
    };

    switch (activeSection) {
      case "overview":
        return <DashboardOverview {...overviewProps} />;
      case "users":
        return <UserManagement {...usersProps} />;
      case "billing":
        return <BillingPage {...billingProps} />;
      case "reports":
        return <ReportsPage {...dashboardData.reports} />;
      default:
        return <DashboardOverview {...overviewProps} />;
    }
  };

  return (
    <OrgAdminLayout
      activeSection={activeSection}
      setActiveSection={setActiveSection}
    >
      {renderActiveSection()}
    </OrgAdminLayout>
  );
}
