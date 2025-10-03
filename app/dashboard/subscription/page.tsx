"use client"

import { useUserType } from "@/components/providers/UserTypeContext";
import Subscribe from "@/components/Subscribe";
import { useSubscription } from "@/hooks/useSubscription";
import React, { useState } from "react";

interface SubscribePageProps {
  orgId?: string;
  mode?: string;
}

const SubscribePage: React.FC<SubscribePageProps> = ({ orgId, mode }) => {
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const { subscription, loading } = useSubscription();
  const { isOrgUser, organisationId, isUserLoading } = useUserType();

  return (
    <div>
      <Subscribe subscription={subscription} loading={loading} isOrgUser={isOrgUser} organisationId={organisationId} isUserLoading={isUserLoading} mode={mode} />
    </div>
  );
};

export default SubscribePage;
