// "use client";

// import { useState, useEffect } from "react";
// import { doc, onSnapshot } from "firebase/firestore";
// import { db } from "@/firebase/client";
// import { useUser } from "@clerk/nextjs";
// import { ActivePlan, FlexiCredits, SubscriptionResponse, Usage } from "@/types";

// // New interface for the hook's props
// interface UseSubscriptionProps {
//   enabled?: boolean;
// }

// interface UseSubscriptionReturn extends SubscriptionResponse {
//   loading: boolean;
// }

// // The hook now accepts the new props
// export function useSubscription({ enabled = true }: UseSubscriptionProps = {}): UseSubscriptionReturn {
//   const { user, isLoaded } = useUser(); // Use isLoaded for better state handling
//   const [subscription, setSubscription] = useState<ActivePlan | null>(null);
//   const [remainingFlexiCredits, setRemainingFlexiCredits] = useState<number | null>(null);
//   const [remainingFlexiPersonalisedInterviews, setRemainingFlexiPersonalisedInterviews] = useState<number | null>(null);
//   const [usage, setUsage] = useState<Usage | null>(null);
//   const [role, setRole] = useState<SubscriptionResponse["role"]>(null);
//   const [loading, setLoading] = useState(true);
//   const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
//   const [flexiCredits, setFlexiCredits] = useState<FlexiCredits[] | null>(null);

//   useEffect(() => {
//     // Wait for Clerk to be fully loaded, the user to exist, AND the hook to be enabled
//     if (!isLoaded || !user?.id || !enabled) {
//       if (isLoaded) { // Only stop loading if Clerk has finished
//         setLoading(false);
//       }
//       return;
//     }

//     const unsub = onSnapshot(doc(db, "users", user.id), (snapshot) => {
//       if (snapshot.exists()) {
//         const data = snapshot.data();
//         setSubscription(data.activePlan || null);
//         setUsage((data.usage as Usage) || null);
//         setRole(data.role || null);
//         setIsSubscribed(data.isSubscribed || null);
//         setFlexiCredits(data.flexiCredits || null);
//         setRemainingFlexiCredits(data.remainingFlexiCredits || null);
//         setRemainingFlexiPersonalisedInterviews(
//           data.remainingFlexiPersonalisedInterviews || null
//         );
//       }
//       setLoading(false);
//     }, (error) => {
//       // It's good practice to handle snapshot listener errors
//       console.error("Subscription listener error:", error);
//       setLoading(false);
//     });

//     return () => unsub(); // Cleanup the listener
//   }, [user?.id, isLoaded, enabled]); // Add isLoaded and enabled to the dependency array

//   return {
//     subscription,
//     isSubscribed,
//     usage,
//     role,
//     loading,
//     flexiCredits,
//     remainingFlexiCredits,
//     remainingFlexiPersonalisedInterviews,
//   };
// }

// "use client";

// import { useState, useEffect } from "react";
// import { doc, onSnapshot } from "firebase/firestore";
// import { db } from "@/firebase/client";
// import { useUser } from "@clerk/nextjs";
// import { ActivePlan, FlexiCredits, SubscriptionResponse, Usage } from "@/types";

// interface UseSubscriptionProps {
//   enabled?: boolean;
// }

// interface UseSubscriptionReturn extends SubscriptionResponse {
//   loading: boolean;
// }

// export function useSubscription({ enabled = true }: UseSubscriptionProps = {}): UseSubscriptionReturn {
//   const { user, isLoaded } = useUser();
//   const [subscription, setSubscription] = useState<ActivePlan | null>(null);
//   const [remainingFlexiCredits, setRemainingFlexiCredits] = useState<number | null>(null);
//   const [remainingFlexiPersonalisedInterviews, setRemainingFlexiPersonalisedInterviews] = useState<number | null>(null);
//   const [usage, setUsage] = useState<Usage | null>(null);
//   const [role, setRole] = useState<SubscriptionResponse["role"]>(null);
//   const [loading, setLoading] = useState(true);
//   const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
//   const [flexiCredits, setFlexiCredits] = useState<FlexiCredits[] | null>(null);

//   useEffect(() => {
//     if (!isLoaded || !user?.id || !enabled) {
//       if (isLoaded) setLoading(false);
//       return;
//     }

//     const orgId = user.publicMetadata?.organisationId as string;

//     // Determine which document to listen to
//     const docRef = orgId 
//       ? doc(db, "organisations", orgId) // This is an Organisation User
//       : doc(db, "users", user.id);       // This is an Individual User

//     const unsub = onSnapshot(docRef, (snapshot) => {
//       if (snapshot.exists()) {
//         const data = snapshot.data();
        
//         // The data structure is slightly different, so we map it consistently
//         setSubscription(data.activePlan || null);
//         setIsSubscribed(data.isSubscribed || (data.activePlan?.planStatus === 'active'));
//         setRole(data.role || null);
        
//         // These fields are specific to individual users, so we default them for org users
//         setUsage((data.usage as Usage) || { interviewsUsed: 0, lastInterview: null });
//         setFlexiCredits(data.flexiCredits || null);
//         setRemainingFlexiCredits(data.remainingFlexiCredits || null);
//         setRemainingFlexiPersonalisedInterviews(data.remainingFlexiPersonalisedInterviews || null);
//       }
//       setLoading(false);
//     });
    
//     // Periodically call the validation API
//     // Now we pass the orgId if it exists
//     const validationPayload = orgId ? { userId: user.id, orgId } : { userId: user.id };
//     fetch("/api/subscription/validation", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(validationPayload),
//     }).catch((err) =>
//       console.error("validateSubscription API error:", err)
//     );

//     return () => unsub(); // Cleanup the listener
//   }, [user?.id, isLoaded, enabled]);

//   return {
//     subscription,
//     isSubscribed,
//     usage,
//     role,
//     loading,
//     flexiCredits,
//     remainingFlexiCredits,
//     remainingFlexiPersonalisedInterviews,
//   };
// }

"use client";

import { useState, useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/firebase/client";
import { useUser } from "@clerk/nextjs";
import { ActivePlan, FlexiCredits, SubscriptionResponse, Usage } from "@/types";

interface UseSubscriptionProps {
  enabled?: boolean;
}

interface UseSubscriptionReturn extends SubscriptionResponse {
  loading: boolean;
}

export function useSubscription({ enabled = true }: UseSubscriptionProps = {}): UseSubscriptionReturn {
  const { user, isLoaded } = useUser();
  const [subscription, setSubscription] = useState<ActivePlan | null>(null);
  const [remainingFlexiCredits, setRemainingFlexiCredits] = useState<number | null>(null);
  const [remainingFlexiPersonalisedInterviews, setRemainingFlexiPersonalisedInterviews] = useState<number | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [role, setRole] = useState<SubscriptionResponse["role"]>(null);
  const [loading, setLoading] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [flexiCredits, setFlexiCredits] = useState<FlexiCredits[] | null>(null);
  const [isOrgSetLimits, setIsOrgSetLimits] = useState<boolean>(false);
  const  [orgUserInterviewLimit, setOrgUserInterviewLimit] = useState<number | null>(null);
  const [orgUserPersonalisedInterviewLimit, setOrgUserPersonalisedInterviewLimit] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoaded || !user?.id || !enabled) {
      if (isLoaded) setLoading(false);
      return;
    }

    const orgId = user.publicMetadata?.organisationId as string;

    // Determine which document to listen to for main subscription data
    const mainDocRef = orgId 
      ? doc(db, "organisations", orgId) // This is an Organisation User
      : doc(db, "users", user.id);       // This is an Individual User

    // Always listen to user's personal document for flexi credits
    const userDocRef = doc(db, "users", user.id);

    let mainUnsubscribed = false;
    let flexiUnsubscribed = false;

    // Listen to main subscription data (org or individual)
    const mainUnsub = onSnapshot(mainDocRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        
        setSubscription(data.activePlan || null);
        setIsSubscribed(data.isSubscribed || (data.activePlan?.planStatus === 'active'));
        setRole(data.role || null);
        setUsage((data.usage as Usage) || { interviewsUsed: 0, lastInterview: null });

        // For individual users, also get flexi credits from main doc
        if (!orgId) {
          setFlexiCredits(data.flexiCredits || null);
          setRemainingFlexiCredits(data.remainingFlexiCredits || null);
          setRemainingFlexiPersonalisedInterviews(data.remainingFlexiPersonalisedInterviews || null);
        }
      }
      mainUnsubscribed = true;
      if (flexiUnsubscribed) setLoading(false);
    });

    // For org users, also listen to their personal flexi credits
    let flexiUnsub: (() => void) | null = null;
    if (orgId) {
      flexiUnsub = onSnapshot(userDocRef, (snapshot) => {
        if (snapshot.exists()) {
          const userData = snapshot.data();
          // Only get flexi credits data from user's personal collection
          setFlexiCredits(userData.flexiCredits || null);
          setRemainingFlexiCredits(userData.remainingFlexiCredits || null);
          setRemainingFlexiPersonalisedInterviews(userData.remainingFlexiPersonalisedInterviews || null);
        } else {
          // If user doc doesn't exist, set flexi credits to null
          setFlexiCredits(null);
          setRemainingFlexiCredits(null);
          setRemainingFlexiPersonalisedInterviews(null);
        }
        flexiUnsubscribed = true;
        if (mainUnsubscribed) setLoading(false);
      });
    } else {
      flexiUnsubscribed = true;
      if (mainUnsubscribed) setLoading(false);
    }
    
    // Periodically call the validation API
    // Now we pass the orgId if it exists
    const validationPayload = orgId ? { userId: user.id, orgId } : { userId: user.id };
    fetch("/api/subscription/validation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validationPayload),
    }).catch((err) =>
      console.error("validateSubscription API error:", err)
    );

    // Cleanup both listeners
    return () => {
      mainUnsub();
      if (flexiUnsub) flexiUnsub();
    };
  }, [user?.id, isLoaded, enabled]);

  return {
    subscription,
    isSubscribed,
    usage,
    role,
    loading,
    flexiCredits,
    remainingFlexiCredits,
    remainingFlexiPersonalisedInterviews,
    
  };
}