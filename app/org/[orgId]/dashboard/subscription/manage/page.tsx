"use client";

import React from "react";
import SubscriptionManagePage from "@/app/dashboard/subscription/manage/page";

export default function OrgDashboardPage({ params }: { params: Promise<{ orgId: string }> }) {
  const resolvedParams = React.use(params);
  return <SubscriptionManagePage orgId={resolvedParams.orgId} mode="org" />;
}