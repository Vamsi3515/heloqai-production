"use client";

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { signInWithCustomToken } from 'firebase/auth';
import { auth as firebaseAuth } from '@/firebase/client'; // Your client-side Firebase instance
import { Loader2 } from 'lucide-react'; // Or your own loader component

interface FirebaseAuthProviderProps {
  children: React.ReactNode;
}

export function FirebaseAuthProvider({ children }: FirebaseAuthProviderProps) {
  const { isSignedIn, isLoaded } = useUser();
  const [isSyncing, setIsSyncing] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;

    // If the user signs out, we're done syncing.
    if (!isSignedIn) {
      setIsSyncing(false);
      return;
    }

    const syncFirebase = async () => {
      try {
        // This is the API route we'll create in the next step
        const res = await fetch('/api/firebase/token'); 
        if (!res.ok) throw new Error('Failed to fetch Firebase custom token.');
        
        const { token } = await res.json();
        await signInWithCustomToken(firebaseAuth, token);

      } catch (error) {
        console.error("Firebase sync error:", error);
      } finally {
        setIsSyncing(false);
      }
    };

    syncFirebase();
    
  }, [isSignedIn, isLoaded]);

  if (isSyncing) {
    return <div className="flex h-screen w-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return <>{children}</>;
}