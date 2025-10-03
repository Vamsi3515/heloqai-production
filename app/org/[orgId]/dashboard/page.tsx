"use client";

import React, { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import Dashboard from "@/app/dashboard/page";
import { useSubscription } from "@/hooks/useSubscription"; // Assuming this is where the hook is used
import { Loader2 } from "lucide-react";

export default function OrgDashboardPage({ params }: { params: Promise<{ orgId: string }> }) {
  const [isAuthReady, setIsAuthReady] = useState(false); // 👈 New state to control the flow
  const resolvedParams = React.use(params);

  // This useEffect now controls when data fetching can begin
  useEffect(() => {
    const prepareAuth = async () => {
      try {
        const auth = getAuth();
        // Wait for the user object to be available
        await auth.authStateReady(); 
        if (auth.currentUser) {
          // Force refresh the token to get the latest claims
          await auth.currentUser.getIdToken(true);
        }
      } catch (error) {
        console.error("Auth preparation failed:", error);
      } finally {
        // Whether it succeeds or fails, we are ready to proceed
        setIsAuthReady(true);
      }
    };
    prepareAuth();
  }, []); // Runs only once on component mount

  if (!isAuthReady) {
    // Render a full-page loader while auth is being prepared
    return <div className="flex items-center justify-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  // The Dashboard component will now only render after auth is ready
  return <Dashboard orgId={resolvedParams.orgId} mode="org" />;
}

// And inside your Dashboard component (`app/dashboard/page.tsx`),
// you would now call the hook like this:
// const { subscription, loading } = useSubscription({ enabled: true }); 
// It's enabled because this component only renders when isAuthReady is true.