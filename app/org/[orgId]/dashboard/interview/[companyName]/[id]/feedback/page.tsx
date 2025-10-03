"use client";

import React from "react";
import AIFeedbackPage from "@/app/dashboard/interview/[companyName]/[id]/feedback/page";

export default function OrgFeedbackPage({ params }: { params: Promise<{ orgId: string; companyName: string; id: string }> }) {
  const resolvedParams = React.use(params);
  return <AIFeedbackPage orgId={resolvedParams.orgId} mode="org" />;
}
