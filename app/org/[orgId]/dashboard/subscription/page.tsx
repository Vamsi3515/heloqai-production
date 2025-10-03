"use client";

import React from "react";
import SubscribePage from "@/app/dashboard/subscription/page";

export default function OrgDashboardPage({ params }: { params: Promise<{ orgId: string }> }) {
  const resolvedParams = React.use(params);
  return <SubscribePage orgId={resolvedParams.orgId} mode="org" />;
}