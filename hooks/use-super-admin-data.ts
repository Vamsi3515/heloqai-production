"use client";

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '@/firebase/client';

export function useSuperAdminData() {
  const { user, isLoaded } = useUser();
  const [data, setData] = useState<any>({ organisations: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Wait for the user to be fully loaded
    if (!isLoaded) return;

    // A super admin doesn't need an orgId, but we check if they are loaded
    if (!user) {
      setIsLoading(false);
      return;
    }

    // This query fetches all documents from the 'organisations' collection,
    // ordered by creation date.
    const orgsQuery = query(collection(db, "organisations"), orderBy("createdAt", "desc"));

    const unsubscribeOrgs = onSnapshot(orgsQuery, (snapshot) => {
      const orgsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setData((prev: any) => ({ ...prev, organisations: orgsList }));
      setIsLoading(false);
    }, (err) => {
      console.error("Super admin listener error:", err);
      setError(err);
      setIsLoading(false);
    });

    // Cleanup the listener when the component unmounts
    return () => {
      unsubscribeOrgs();
    };
  }, [user, isLoaded]);

  return { superAdminData: data, isLoading, error };
}