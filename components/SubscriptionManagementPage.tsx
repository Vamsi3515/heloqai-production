"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  ChevronRight,
  CreditCard,
  HelpCircle,
  Loader2,
  AlertTriangle,
  ChevronDown,
  PlusCircle,
  History,
} from "lucide-react";
import { FlexiCredits, SubscriptionManagementProps } from "@/types";
import BusinessPlanInfoModal from "./ui/BusinessPlanInfoModal";
import { useUser } from "@clerk/nextjs";

// --- UI Sub-components ---

const StatCard = ({
  title,
  value,
  total,
  tooltip,
}: {
  title: string;
  value: number;
  total?: number;
  tooltip: string;
}) => {
  const percentage = total && total > 0 ? (value / total) * 100 : 0;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-gray-400">
          {title}
        </p>
        <div className="relative group">
          <HelpCircle className="h-4 w-4 text-slate-400 dark:text-gray-500" />
          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 bg-gray-800 text-white text-xs rounded-md p-2 text-center pointer-events-none z-10">
            {tooltip}
          </span>
        </div>
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <p className="text-3xl font-bold text-slate-900 dark:text-white">
          {value}
        </p>
        {typeof total === "number" && (
          <p className="text-slate-500 dark:text-gray-400">/ {total}</p>
        )}
      </div>
      {typeof total === "number" && (
        <div className="mt-4 w-full bg-slate-200 dark:bg-gray-700 rounded-full h-2">
          <motion.div
            className="bg-purple-600 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      )}
    </div>
  );
};

const CancelSubscriptionModal = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-md rounded-2xl border border-gray-800 bg-blue-100 dark:bg-blue-500/10 p-6 shadow-lg"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-yellow-500/10">
            <AlertTriangle className="h-6 w-6 text-yellow-500" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">
              Cancel Subscription
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
              This is a business plan managed by your organization.
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-500 dark:text-gray-400">
          To make changes or cancel this subscription, please contact your
          organization's administrator. We are unable to process cancellations
          directly for team accounts.
        </p>
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700"
          >
            I Understand
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const FlexiCreditHistory = ({ credits }: { credits: FlexiCredits[] }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!credits || credits.length === 0) {
    return (
      <p className="text-center text-sm text-slate-500 dark:text-gray-500 mt-4">
        No Flexi Credits purchased yet.
      </p>
    );
  }

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-GB");
  };

  const sortedCredits = [...credits].sort(
    (a, b) =>
      new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime()
  );

  return (
    <details
      className="group mt-6"
      onToggle={(e) => setIsOpen((e.target as any).open)}
    >
      <summary className="flex cursor-pointer list-none items-center justify-center gap-2 text-sm font-medium text-purple-600 dark:text-purple-400 hover:underline">
        <History size={16} />
        View Purchase History
        <ChevronDown
          className={`h-4 w-4 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </summary>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 space-y-3 overflow-hidden"
          >
            {sortedCredits.map((credit, index) => {
              const isExpired = new Date(credit.expiry) < new Date();
              return (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900 p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-gray-200">
                      Flexi Credit Pack
                    </p>
                    <p className="text-xs text-slate-500 dark:text-gray-400">
                      Purchased: {formatDate(credit.purchasedAt)}
                    </p>
                  </div>
                  <div
                    className={`text-right ${
                      isExpired ? "text-red-500" : "text-green-500"
                    }`}
                  >
                    <p className="font-bold">
                      {isExpired ? "Expired" : "Active"}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-300">
                      Expires: {formatDate(credit.expiry)}
                    </p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </details>
  );
};

// --- MAIN PAGE COMPONENT ---

const SubscriptionManagementPage = ({
  subscription,
  loading,
  flexiCredits,
  remainingFlexiCredits,
  remainingFlexiPersonalisedInterviews,
  isOrgUser,
  organisationId,
  isUserLoading,
  mode,
}: SubscriptionManagementProps) => {
  const router = useRouter();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBusinessModalOpen, setIsBusinessModalOpen] = useState(false);
  const { user } = useUser();

  //subscription expiry validation
  useEffect(() => {
    fetch("/api/subscription/validation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user?.id }),
    }).catch((err) => console.error("validateSubscription API error:", err));
  }, [user?.id]);

  if (loading || isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  const activePlan = subscription;
  const isBusinessPlan =
    activePlan?.type === "business" || activePlan?.type === "organisation";

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <>
      <main className="min-h-screen theme-background px-4 py-8 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-4xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* CORRECTED: This div now stacks vertically on mobile and horizontally on larger screens */}
            <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Plan & Billing
                </h1>
                <p className="mt-1 text-base text-slate-500 dark:text-gray-400">
                  Manage your plan and view your usage details.
                </p>
              </div>
              <button
                onClick={() => {
                  if (isOrgUser) {
                    router.push(`/org/${organisationId}/dashboard`);
                  } else {
                    router.push("/dashboard");
                  }
                }}
                className="inline-flex items-center gap-2 self-end rounded-lg border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800/50 px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 shadow-sm hover:bg-slate-100 dark:hover:bg-gray-800 sm:self-auto"
              >
                <ArrowLeft className="h-4 w-4" />
                {/* CORRECTED: This text is now hidden on mobile screens */}
                <span className="hidden sm:inline">Back to Dashboard</span>
              </button>
            </div>
          </motion.div>

          {/* Current Plan Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h5 className="text-2xl font-semibold text-slate-800 dark:text-gray-200 mb-4">
              Current Plan
            </h5>
            <div className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 p-6 shadow-sm">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/20">
                    <CheckCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {activePlan?.planName || "N/A"}
                    </p>
                    <span
                      className={`inline-flex items-center rounded-md ${
                        activePlan?.planStatus === "active"
                          ? "bg-green-100 dark:bg-green-900/30 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-300 ring-1 ring-inset ring-green-600/20"
                          : "bg-red-100 dark:bg-red-900/30 px-2 py-1 text-xs font-medium text-red-700 dark:text-red-300 ring-1 ring-inset ring-red-600/20"
                      }`}
                    >
                      {activePlan?.planStatus === "active"
                        ? "Active"
                        : "Expired"}
                    </span>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p
                    className={`text-sm ${
                      activePlan?.planStatus === "active"
                        ? "text-slate-500 dark:text-gray-400"
                        : "text-red-500"
                    }`}
                  >
                    {/* {activePlan?.planId === "kickstarter"
                      ? "Expires on"
                      : "Expires on"} */}
                    {activePlan?.planStatus === "active"
                      ? "Expires on"
                      : "Expired on"}
                  </p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {activePlan?.planId === "kickstarter"
                      ? "Never"
                      : formatDate(activePlan?.resetDate)}
                  </p>
                </div>
              </div>
              <div className="mt-6 border-t border-slate-200 dark:border-gray-800 pt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-slate-500 dark:text-gray-400" />
                  <p className="text-sm text-slate-600 dark:text-gray-300">
                    {isBusinessPlan
                      ? "Billed to your organization"
                      : "Managed via Razorpay"}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (isBusinessPlan) {
                      setIsBusinessModalOpen(true);
                    } else {
                      if (isOrgUser) {
                        router.push(
                          `/org/${organisationId}/dashboard/subscription`
                        );
                        return;
                      }
                      router.push("/dashboard/subscription");
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700"
                >
                  Change Plan <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Usage Section */}
          {!isOrgUser && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h5 className="text-2xl font-semibold text-slate-800 dark:text-gray-200 mt-10 mb-4">
                Monthly Usage
              </h5>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <StatCard
                  title="Remaining Interviews"
                  value={activePlan?.remainingInterviews ?? 0}
                  total={activePlan?.features?.maxInterviews}
                  tooltip="The number of standard AI interviews from your monthly plan."
                />
                <StatCard
                  title="Personalized Interviews"
                  value={activePlan?.remainingPersonalisedInterviews ?? 0}
                  total={activePlan?.features?.maxPersonalisedInterviews}
                  tooltip="The number of new interviews you can create with our AI assistant from your monthly plan."
                />
              </div>
            </motion.div>
          )}

          {/* --- NEW FLEXI CREDITS SECTION --- */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="mt-10 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 p-6 shadow-sm">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-semibold text-slate-800 dark:text-gray-200">
                    Flexi Credits (Top-ups)
                  </h3>
                  <div className="relative group">
                    <HelpCircle className="h-4 w-4 text-slate-400 dark:text-gray-500" />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-64 bg-gray-800 text-white text-xs rounded-md p-2 text-center pointer-events-none z-10">
                      Each Flexi Credit gives you one standard interview and one
                      personalized interview. They are used after your monthly
                      allowance is finished.
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (isOrgUser) {
                      router.push(
                        `/org/${organisationId}/dashboard/subscription`
                      );
                    } else {
                      router.push("/dashboard/subscription");
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700"
                >
                  <PlusCircle className="h-4 w-4" /> Buy More Credits
                </button>
              </div>
              <div className="mt-6 border-t border-slate-200 dark:border-gray-800 pt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <StatCard
                  title="Flexi Interviews Available"
                  value={remainingFlexiCredits ?? 0}
                  tooltip="One-time interviews purchased via the Flexi plan."
                />
                <StatCard
                  title="Flexi Personalized Available"
                  value={remainingFlexiPersonalisedInterviews ?? 0}
                  tooltip="One-time personalized interviews purchased via the Flexi plan."
                />
              </div>
              <FlexiCreditHistory credits={flexiCredits || []} />
            </div>
          </motion.div>

          {isBusinessPlan && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-10"
            >
              <button
                onClick={() => setIsModalOpen(true)}
                className="text-sm font-medium text-red-600 dark:text-red-500 hover:underline"
              >
                Cancel Subscription
              </button>
            </motion.div>
          )}
        </div>
      </main>
      <BusinessPlanInfoModal
        isOpen={isBusinessModalOpen}
        onClose={() => setIsBusinessModalOpen(false)}
        orgEmail={""}
      />
      <CancelSubscriptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default SubscriptionManagementPage;
