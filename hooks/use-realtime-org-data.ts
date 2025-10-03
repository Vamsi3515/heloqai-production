"use client";

import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { doc, collection, query, where, onSnapshot, orderBy, limit, Timestamp } from "firebase/firestore";
import { db } from "@/firebase/client";

export function useRealtimeOrgData() {
  const { user } = useUser();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!user) return;
    const orgId = user.publicMetadata?.organisationId as string;
    if (!orgId) {
      setIsLoading(false);
      return;
    }

    // Listener 1: Main organisation document
    const orgDocRef = doc(db, "organisations", orgId);
    const unsubscribeOrg = onSnapshot(orgDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setData((prev: any) => ({ ...prev, ...docSnap.data() }));
      } else {
        setError(new Error("Organisation not found."));
      }
      setIsLoading(false);
    });

    // Listener 2: The full list and count of users
    const usersQuery = query(collection(db, "users"), where("orgId", "==", orgId));
    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
      const usersList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setData((prev: any) => ({ ...prev, users: usersList, usersCount: snapshot.size }));
    });

    // Listener 3: Total interviews used
    const interviewsQuery = query(collection(db, "interviews"), where("orgId", "==", orgId));
    const unsubscribeInterviews = onSnapshot(interviewsQuery, (snapshot) => {
      setData((prev: any) => ({ ...prev, interviewsUsed: snapshot.size }));
    });

    // --- NEW LISTENERS ---
    // Listener 4: Count of interviews this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyQuery = query(collection(db, "interviews"), where("orgId", "==", orgId), where("createdAt", ">=", startOfMonth.toISOString()));
    const unsubscribeMonthly = onSnapshot(monthlyQuery, (snapshot) => {
        setData((prev: any) => ({ ...prev, interviewsThisMonth: snapshot.size }));
    });

    // Listener 5: List of recent interviews
    const recentQuery = query(collection(db, "interviews"), where("orgId", "==", orgId), orderBy("createdAt", "desc"), limit(5));
    const unsubscribeRecent = onSnapshot(recentQuery, (snapshot) => {
        const recentList = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                candidate: data.candidateName || 'N/A',
                date: new Date(data.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                status: data.status || 'Unknown'
            };
        });
        setData((prev: any) => ({ ...prev, recentInterviews: recentList }));
    });

    return () => {
      unsubscribeOrg();
      unsubscribeUsers();
      unsubscribeInterviews();
      unsubscribeMonthly(); // Don't forget to cleanup new listeners
      unsubscribeRecent();
    };
  }, [user]);

  return { dashboardData: data, isLoading, error };
}