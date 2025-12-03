"use client";

import { useUser, useSession } from "@clerk/nextjs"; // 👈 1. Import useSession
import { useEffect, useState } from "react"; // 👈 Import useState
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Loader2 } from "lucide-react"; // For a better loading indicator

function OrgOnboardingInner() {
  const { isSignedIn } = useUser();
  const { session } = useSession(); // 👈 2. Get the session object
  const router = useRouter();
  const searchParams = useSearchParams();
  const orgId = searchParams.get("orgId");
  
  // Add state for better UI feedback
  const [status, setStatus] = useState("Setting up your organisation account...");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isSignedIn) {
      router.replace("/sign-in?redirect_url=" + encodeURIComponent(window.location.href));
      return;
    }

    if (!orgId) return;

    const setup = async () => {
      try {
        const res = await fetch("/api/org/complete-onboarding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orgId }),
        });

        if (res.ok) {
          // --- THIS IS THE FIX ---
          setStatus("Syncing your session...");
          if (session) {
            // Force a refresh to get the new token with the org_admin role
            await session.reload(); 
          }

          // Now it's safe to redirect. Use a full navigation to ensure
          // server-rendered data and Firebase permissions are refreshed.
          window.location.href = "/org-admin/dashboard";
        } else {
          const data = await res.json();
          throw new Error(data.error || "Onboarding failed.");
        }
      } catch (err: any) {
        setError(err.message);
        setStatus("An error occurred.");
      }
    };

    setup();
  }, [isSignedIn, orgId, router, session]); // 👈 3. Add session to dependencies

  return (
    <div className="flex h-screen flex-col items-center justify-center text-center">
      <div className="flex items-center gap-4 text-2xl font-semibold">
        {!error && <Loader2 className="h-8 w-8 animate-spin" />}
        <h1>{status}</h1>
      </div>
      {error && <p className="mt-4 text-red-600 max-w-sm">{error}</p>}
    </div>
  );
}

export default function OrgOnboardingPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <OrgOnboardingInner />
    </Suspense>
  );
}