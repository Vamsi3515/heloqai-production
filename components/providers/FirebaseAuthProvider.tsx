'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { signInWithCustomToken } from 'firebase/auth';
import { auth as firebaseAuth } from '@/firebase/client';
import AppLoader from '../AppLoader';
import { usePathname } from 'next/navigation'; // 👈 Import usePathname

interface FirebaseAuthProviderProps {
  children: React.ReactNode;
}

export function FirebaseAuthProvider({ children }: FirebaseAuthProviderProps) {
  const { user, isSignedIn, isLoaded } = useUser();
  const [isSyncing, setIsSyncing] = useState(true);
  const pathname = usePathname(); // 👈 Get the current URL path

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    // Don't try to sync if the user isn't signed in
    if (!isSignedIn) {
      setIsSyncing(false);
      return;
    }

    // --- THIS IS THE FIX ---
    // We explicitly prevent the sync from running on the page that sets the metadata.
    if (pathname.startsWith('/complete-join')) {
      setIsSyncing(false);
      return;
    }

    const syncFirebase = async () => {
      try {
        const res = await fetch('/api/firebase/firebase-token');
        if (!res.ok) {
          throw new Error('Failed to fetch Firebase custom token.');
        }
        const { token } = await res.json();
        await signInWithCustomToken(firebaseAuth, token);
        console.log("Firebase client synced with Clerk user.");
      } catch (error) {
        console.error("Firebase sync error:", error);
      } finally {
        setIsSyncing(false);
      }
    };

    syncFirebase();
    
  }, [isSignedIn, isLoaded, pathname]); // 👈 Add pathname to dependencies

  if (isSyncing) {
    return <AppLoader />;
  }

  return <>{children}</>;
}