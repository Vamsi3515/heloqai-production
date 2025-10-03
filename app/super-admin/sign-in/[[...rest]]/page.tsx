"use client"

import { SignIn } from "@clerk/nextjs"

export default function SuperAdminSignInPage() {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <SignIn 
        path="/super-admin/sign-in"
        routing="path"
        signUpUrl="" // disables sign-up
        afterSignInUrl="/super-admin/dashboard"
      />
    </div>
  )
}