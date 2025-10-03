"use client";

import React from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  FileText,
  Bell,
  AlertTriangle,
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ToastProvider } from "@heroui/react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import SubscriptionButton from "@/components/ui/SubscriptionButton";
import { useSubscription } from "@/hooks/useSubscription";
import { useUserType } from "../providers/UserTypeContext";
import "../../app/globals.css";
import EloquaiLogo from "./EloquaiLogo";

// Props for the layout component
interface OrgAdminLayoutProps {
  children: React.ReactNode;
  activeSection: string;
  setActiveSection: (section: string) => void;
}

const OrgAdminLayout = ({
  children,
  activeSection,
  setActiveSection,
}: OrgAdminLayoutProps) => {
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

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "User Management", icon: Users },
    { id: "billing", label: "Plan & Billing", icon: CreditCard },
    { id: "reports", label: "Reports", icon: FileText },
  ];

  function isAppleDevice() {
    if (typeof navigator === "undefined") return false;
    return /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);
  }

  React.useEffect(() => {
    if (isAppleDevice()) {
      setShowApplePopup(true);
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-themebackground text-white font-inter overflow-hidden theme-text">
      {/* Background Animation Elements from MainAppLayout */}
      <div className="absolute top-0 left-0 w-96 h-96 dark:bg-purple-700 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 dark:bg-indigo-700 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 dark:bg-blue-700 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 flex min-h-screen w-full">
        {/* Sidebar Navigation */}
        <aside className="w-64 flex-shrink-0 bg-white/10 dark:bg-gray-900/80 backdrop-blur-sm border-r border-gray-600/30 dark:border-gray-700/50 p-6 hidden md:flex flex-col ">
          <Link href="/org-admin/dashboard" className="mb-4">
            <div>
              <EloquaiLogo />
            </div>
          </Link>
          <p className="text-[15px] text-gray-500 dark:text-gray-400 border-t border-gray-600/30 dark:border-gray-700/50 pt-2 mb-8">
            Organisation Admin
          </p>
          <nav className="flex flex-col gap-2 theme-text">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === item.id
                    ? "bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)] text-white shadow-lg"
                    : "text-gray-600 dark:text-gray-300 hover:bg-white/20 dark:hover:bg-gray-800/50"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>
          <div className="mt-auto">
            {/* Footer content */}
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
              Powered by HeloqAI.
            </p>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Top Header */}
          <header className="flex items-center justify-between h-16 px-6 border-b border-gray-600/30 dark:border-gray-700/50 bg-white/10 dark:bg-gray-900/50 backdrop-blur-sm flex-shrink-0">
            <div>
              <h1 className="text-lg font-semibold text-gray-800 dark:text-white capitalize">
                {activeSection.replace("_", " ")}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <ToggleSwitch />
              <button className="p-2 rounded-full hover:bg-white/20 dark:hover:bg-gray-800/50 transition-colors">
                <Bell size={20} className="text-gray-600 dark:text-gray-400" />
              </button>
              <div className="flex items-center gap-2">
                <UserButton afterSignOutUrl="/" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:inline">
                  {user?.organizationMemberships[0]?.organization.name ||
                    user?.fullName}
                </span>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-6 lg:p-10 overflow-y-auto bg-themebackground">
            <ToastProvider placement="top-center" />
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {children}
            </motion.div>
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
                    It looks like you're on an Apple device. Due to current
                    platform restrictions, the real-time voice feature may not
                    perform as expected.
                  </p>
                  <p className="text-gray-400 text-sm mb-8 px-4">
                    For the best experience, we recommend using a non-Apple
                    device for now. We are actively working on a solution.
                  </p>

                  {/* Action Button */}
                  <button
                    onClick={() => {
                      setShowApplePopup(false);
                      router.push("/");
                    }}
                    className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
                  >
                    I Understand, Return to Home
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default OrgAdminLayout;
