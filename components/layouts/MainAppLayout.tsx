"use client";

import ToggleSwitch from "@/components/ui/ToggleSwitch";
import { UserButton, useUser } from "@clerk/nextjs";
import { ToastProvider } from "@heroui/react";
import { useTheme } from "next-themes";
import Link from "next/link";
import React, { ReactNode, useEffect } from "react";
import SubscriptionButton from "@/components/ui/SubscriptionButton";
import { useSubscription } from "@/hooks/useSubscription";
import { AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useUserType } from "../providers/UserTypeContext";
import "../../app/globals.css";
import WeakNetworkAlert from "@/components/WeakNetworkAlert";

const MainAppLayout = ({ children }: { children: ReactNode }) => {
  const { theme, setTheme } = useTheme();
  const { user } = useUser();
  const {
    subscription,
    isSubscribed,
    loading,
    flexiCredits,
    remainingFlexiCredits,
    remainingFlexiPersonalisedInterviews,
  } = useSubscription();
  const [showApplePopup, setShowApplePopup] = React.useState(false);
  const router = useRouter();
  const { isOrgUser, organisationId, isUserLoading } = useUserType();

  function isAppleDevice() {
    if (typeof navigator === "undefined") return false;
    return /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);
  }

  useEffect(() => {
    console.log("Is Org User:", isOrgUser, "Organisation ID:", organisationId);
  });

  React.useEffect(() => {
    if (isAppleDevice()) {
      setShowApplePopup(true);
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-themebackground text-white font-inter flex flex-col items-center py-2 px-2 sm:px-3 lg:px-3 overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 dark:bg-purple-700 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 dark:bg-indigo-700 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 dark:bg-blue-700 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>

      <nav className="relative z-2 w-full flex items-center justify-between p-4 sm:p-6 mb-6 rounded-2xl dark:bg-gray-900 bg-opacity-70 shadow-lg dark:border dark:border-gray-700/50">
        <h1 className="text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)]">
          <Link href="/dashboard">HeloqAI.</Link>
        </h1>
        {/* Responsive spacing: space-x-2 on mobile, space-x-4 on larger screens */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          <SubscriptionButton
            subscription={subscription}
            isSubscribed={isSubscribed}
            isLoading={loading}
            flexiCredits={flexiCredits}
            remainingFlexiCredits={remainingFlexiCredits}
            remainingFlexiPersonalisedInterviews={
              remainingFlexiPersonalisedInterviews
            }
            isOrgUser={isOrgUser}
            organisationId={organisationId}
            isUserLoading={isUserLoading}
          />
          <ToggleSwitch />
          <span className="text-gray-400 text-sm hidden sm:block">
            {user?.username || "Guest"}
          </span>
          <UserButton afterSignOutUrl="/" />
        </div>
      </nav>

      {/* Network signal popup */}
      <WeakNetworkAlert />

      <main className="z-10 w-full bg-themebackground">
        <ToastProvider placement="top-center" />
        {children}
        {showApplePopup && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
            <div className="bg-gray-800 text-gray-200 rounded-xl shadow-2xl p-8 max-w-md mx-auto text-center border border-yellow-500/30">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-500/10 mb-4">
                <AlertTriangle
                  className="h-8 w-8 text-yellow-400"
                  aria-hidden="true"
                />
              </div>

              <h2 className="text-xl font-bold mb-2 text-white">
                Compatibility Notice
              </h2>

              <p className="text-gray-400 mb-6 px-4">
                It looks like you're on an Apple device. Due to current platform
                restrictions, the real-time voice feature may not perform as
                expected.
              </p>
              <p className="text-gray-400 text-sm mb-8 px-4">
                For the best experience, we recommend using a non-Apple device
                for now. We are actively working on a solution.
              </p>

              {/* Action Button */}
              <button
                onClick={() => {
                  router.push("/");
                }}
                className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                I Understand, Return to Home
              </button>
            </div>
          </div>
        )}
      </main>

      <p className="relative z-20 mt-8 text-xs text-gray-600 dark:text-white">
        Powered by HeloqAI.
      </p>
    </div>
  );
};

export default MainAppLayout;