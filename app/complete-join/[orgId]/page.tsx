"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useSession } from "@clerk/nextjs";

// This code is correct and can be used as-is in the new location.
export default function CompleteJoinPage({ params }: { params: { orgId: string } }) {
  const router = useRouter();
  const { session } = useSession(); // 👈 Destructure session from useSession()
  const { orgId } = params;
  const [status, setStatus] = useState("Finalizing your membership...");
  const [error, setError] = useState("");

  useEffect(() => {
    const completeJoin = async () => {
      try {
        const response = await fetch('/api/orgs/join', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orgId }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to join organisation.");
        }
        
        setStatus("Success! Redirecting to your dashboard...");

        if (session) {
            await session.reload(); 
          }

        router.push(`/org/${orgId}/dashboard`);

      } catch (err: any) {
        setError(err.message);
        setStatus("An error occurred.");
      }
    };

    completeJoin();
  }, [orgId, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center bg-[#111827]">
      <div className="flex items-center gap-4 text-2xl font-semibold">
        {!error && <Loader2 className="h-8 w-8 animate-spin" />}
        <h1>{status}</h1>
      </div>
      {error && (
        <p className="mt-4 text-red-600 max-w-sm">{error}</p>
      )}
    </div>
  );
}