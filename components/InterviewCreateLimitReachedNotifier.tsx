'use client';

import { useEffect, useRef } from 'react';
import { addToast } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';

interface LimitReachedNotifierProps {
  show: boolean;
  onToastShown: () => void;
  isOrgUser?: boolean;
}

const InterviewCreateLimitReachedNotifier = ({ show, onToastShown, isOrgUser }: LimitReachedNotifierProps) => {
  const router = useRouter();
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (show && !hasShownRef.current) {
      addToast({
        title: "Interview Limit Reached",
        color: "danger",
        timeout: 8000,
        icon: <AlertTriangle size={24} />,
        description: (
          <div className="flex flex-col items-start gap-4">
            <p className="text-sm">
              {isOrgUser
                ? "Your organization has reached its limit for creating new interviews. Please contact your administrator or upgrade your plan."
                : "You've reached your limit for creating new interviews. Please upgrade to continue."}
            </p>
            <button
              onClick={() => router.push("/dashboard/subscription")}
              className="self-end px-3 py-1.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md"
            >
              Upgrade Plan
            </button>
          </div>
        ),
      });
      hasShownRef.current = true;
      onToastShown();
    }
    if (!show) {
      hasShownRef.current = false;
    }
  }, [show, onToastShown, router]);

  return null;
};

export default InterviewCreateLimitReachedNotifier;