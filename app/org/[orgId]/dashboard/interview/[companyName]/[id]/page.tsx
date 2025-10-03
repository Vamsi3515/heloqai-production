"use client";

import React from "react";
import InterviewPage from "@/app/dashboard/interview/[companyName]/[id]/page";

export default function OrgInterviewPage({ params }: { params: Promise<{ orgId: string; companyName: string; id: string }> }) {
  const resolvedParams = React.use(params);
  return <InterviewPage orgId={resolvedParams.orgId} mode="org" />;
}
