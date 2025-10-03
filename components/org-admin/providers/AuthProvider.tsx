"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { signInWithCustomToken } from "firebase/auth";
import { auth as firebaseAuth } from "@/firebase/client";
import CircularLoader from "../CircularLoader";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { getToken } = useAuth();
  const { isSignedIn } = useUser();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("AuthProvider useEffect triggered, isSignedIn:", isSignedIn);
    const signInWithClerkToken = async () => {
      if (isSignedIn) {
        console.log("User is signed in, attempting to get token and sign in to Firebase");
        // Get the special token from Clerk for Firebase integration
        const token = await getToken({ template: "integration_firebase" });
        console.log("Received token from Clerk:", token);
        if (token) {
          // Use the token to sign into Firebase
          await signInWithCustomToken(firebaseAuth, token);
        }
      }
      setLoading(false);
    };

    signInWithClerkToken();
  }, [isSignedIn, getToken]);

  if (loading) {
    return <CircularLoader />; 
  }

  return <>{children}</>;
}