"use client";

import { SignOutButton } from "@clerk/nextjs";
import { AlertTriangle } from "lucide-react";

export default function NotAuthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-md rounded-2xl max-w-md w-full p-8 text-center">
        <div className="flex justify-center mb-4">
          <AlertTriangle className="h-12 w-12 text-red-500" />
        </div>

        <h1 className="text-2xl font-bold mb-2 text-black">Access Denied</h1>
        <p className="text-gray-600 mb-6">
          You don’t have the necessary permissions to access this page.
        </p>

        <SignOutButton>
          <button className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-xl transition">
            Sign Out
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}