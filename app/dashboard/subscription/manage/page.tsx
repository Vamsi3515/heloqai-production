"use client";

import { useUserType } from "@/components/providers/UserTypeContext";
import SubscriptionManagementPage from "@/components/SubscriptionManagementPage";
import { useSubscription } from "@/hooks/useSubscription";
import React from "react";

interface SubscriptionManagePageProps {
  orgId?: string;
  mode?: string;
}

const SubscriptionManagePage: React.FC<SubscriptionManagePageProps> = ({ orgId, mode }) => {
  
  const { 
    subscription, 
    loading, 
    flexiCredits, 
    remainingFlexiCredits, 
    remainingFlexiPersonalisedInterviews 
  } = useSubscription();
  const { isOrgUser, organisationId, isUserLoading } = useUserType();

  // Use orgId prop when available (for org routes), otherwise use organisationId from context
  const effectiveOrgId = orgId || organisationId;
  const effectiveIsOrgUser = mode === "org" || isOrgUser;

  return (
    <div>
      <SubscriptionManagementPage 
        subscription={subscription} 
        loading={loading} 
        flexiCredits={flexiCredits} 
        remainingFlexiCredits={remainingFlexiCredits} 
        remainingFlexiPersonalisedInterviews={remainingFlexiPersonalisedInterviews} 
        isOrgUser={effectiveIsOrgUser}
        organisationId={effectiveOrgId}
        isUserLoading={isUserLoading}
        mode={mode}
      />
    </div>
  );
};

export default SubscriptionManagePage;