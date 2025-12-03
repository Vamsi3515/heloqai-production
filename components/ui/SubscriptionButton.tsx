"use client";

import { Crown } from "lucide-react";
import Link from "next/link";
import CircularLoader from "../CircularLoader";
import { SubscriptionButtonProps } from "@/types";

const SubscriptionButton = ({
  onClick,
  className = "",
  isLoading,
  flexiCredits,
  isSubscribed,
  subscription,
  remainingFlexiCredits,
  remainingFlexiPersonalisedInterviews,
  isOrgUser,
  organisationId,
  isUserLoading,
}: SubscriptionButtonProps) => {
  // Compute target path explicitly and log values for debugging
  let isProPath = "/dashboard/subscription/manage";
  try {
    const isKickstarter = subscription?.planId === "kickstarter";
    const noFlexiCredits = (flexiCredits || []).length === 0;

    if (isKickstarter && noFlexiCredits) {
      isProPath = "/dashboard/subscription";
    } else if (isOrgUser && organisationId) {
      isProPath = `/org/${organisationId}/dashboard/subscription/manage`;
    } else {
      isProPath = "/dashboard/subscription/manage";
    }
  } catch (err) {
    console.error("[SubscriptionButton] error computing isProPath:", err);
  }

  console.log(
    "[SubscriptionButton] isProPath:",
    isProPath,
    "isOrgUser:",
    isOrgUser,
    "organisationId:",
    organisationId,
    "subscription.planId:",
    subscription?.planId,
    "flexiCredits.len:",
    (flexiCredits || []).length
  );
  
  const showGoPro =
    subscription?.planId === "kickstarter" &&
    (remainingFlexiCredits ?? 0) === 0 &&
    (remainingFlexiPersonalisedInterviews ?? 0) === 0;

  return (
    <Link href={isProPath}>
      <button
        className={`
          cursor-pointer
          inline-flex items-center justify-center gap-2 
          px-3 sm:px-4 py-2  // Responsive padding
          font-semibold text-white
          border border-transparent
          rounded-lg 
          transition-all duration-300 ease-in-out
          bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)]
          hover:scale-[1.03] hover:shadow-lg hover:shadow-purple-500/20
          active:scale-[0.98]
          focus:outline-none focus:ring-2 focus:ring-offset-2 
          focus:ring-blue-500
          dark:focus:ring-offset-gray-900
          ${className}
        `}
      >
        {isLoading ? (
          <CircularLoader />
        ) : showGoPro ? (
          <>
            <Crown size={16} fill="#F7B900" className="text-[#F7B900]" />
            {/* This text will only appear on screens larger than 'sm' */}
            <span className="hidden sm:inline text-white font-bold">
              Go Pro
            </span>
          </>
        ) : (
          <>
            <Crown size={16} />
            {/* This text will only appear on screens larger than 'sm' */}
            <span className="hidden sm:inline">Manage Plan</span>
          </>
        )}
      </button>
    </Link>
  );
};

export default SubscriptionButton;