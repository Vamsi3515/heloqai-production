"use client";

import { SignUp, SignedIn, SignedOut } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function JoinOrgPage({
  params,
}: {
  params: { slug: string[] };
}) {
  // For a catch-all route, params.slug is an array of path segments.
  // The organisation ID will be the first segment.
  const orgId = params.slug?.[0];

  if (!orgId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Invalid invitation link.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-100">
      <SignedIn>
        {/* If user is already signed in, redirect them to the finalization page */}
        <RedirectToComplete orgId={orgId} />
      </SignedIn>

      <SignedOut>
        <div className="text-center mb-8">
          <h6 className="text-2xl font-bold theme-text">Join Organisation</h6>
          <p className="text-slate-600">
            Create an account or sign in to accept your invitation.
          </p>
          <p className="text-sm text-red-500">
            Do not close this tab or navigate away.
          </p>
        </div>
        {/* These props tell Clerk how to manage routing correctly */}
        <SignUp
          routing="path"
          path="/join"
          signInUrl="/sign-in"
          afterSignUpUrl={`/complete-join/${orgId}`}
          afterSignInUrl={`/complete-join/${orgId}`}
        />
      </SignedOut>
    </div>
  );
}

// This helper component remains mostly the same
function RedirectToComplete({ orgId }: { orgId: string }) {
  const router = useRouter();
  useEffect(() => {
    // Redirect to the new, separate completion route
    router.push(`/complete-join/${orgId}`);
  }, [orgId, router]);

  return (
    <div className="text-center">
      <h6 className="text-2xl font-semibold theme-text">Redirecting...</h6>
      <p>Please wait while we add you to the organisation.</p>
      <p className="text-sm text-red-500">
        Do not close this tab or navigate away.
      </p>
    </div>
  );
}
