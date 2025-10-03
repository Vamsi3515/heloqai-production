"use client"

import { useEffect } from "react";
import { auth as firebaseAuth } from "@/firebase/client";
import { signInWithCustomToken } from "firebase/auth";
import { useUser } from "@clerk/nextjs";

export function FirebaseAuthSync() {
  const { user, isSignedIn } = useUser();

  useEffect(() => {
    if (!isSignedIn) return;

    (async () => {
      const res = await fetch("/api/firebase/firebase-token");
      const { token } = await res.json();
      await signInWithCustomToken(firebaseAuth, token);
    })();
  }, [isSignedIn]);

  return null;
}