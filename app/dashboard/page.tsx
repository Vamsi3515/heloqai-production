"use client";

import Banner from "@/components/Banner";
import InterviewCard from "@/components/InterviewCard";
import TextAnimationWelcome from "@/components/animations/reactbits/SplitText";
import VoiceAssistantInterface from "@/components/VoiceAssistantInterface";
import { firebaseLogin } from "@/lib/utils";
import { useUser } from "@clerk/nextjs";
import { addToast, CircularProgress } from "@heroui/react";
import React, { useState, useCallback, useEffect, useMemo } from "react";
import SplitText from "@/components/animations/reactbits/SplitText";
import { useSubscription } from "@/hooks/useSubscription";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import LimitReachedNotifier from "@/components/InterviewLimitReachedNotifier";
import { Commet } from "react-loading-indicators";
import InterviewCreateLimitReachedNotifier from "@/components/InterviewCreateLimitReachedNotifier";
import { useUserType } from "@/components/providers/UserTypeContext";
import VoiceAssistantInstructionsModal from "@/components/VoiceAssistantInstructionsModal";
import ResumeInterviewSection from "@/components/ResumeInterviewSection";

interface DashboardProps {
  orgId?: string;
  mode?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ orgId, mode }) => {
  const [isAssistantVisible, setIsAssistantVisible] = useState(false);
  const [interviews, setInterviews] = useState([]);
  const { user } = useUser();
  const [isLoading, setIsLoading] = useState(true);
  const [pastInterviews, setPastInterviews] = useState([]);
  const [showWelcomeMsg, setShowWelcomeMsg] = useState(true);
  const {
    subscription,
    isSubscribed,
    usage,
    role,
    loading,
    remainingFlexiCredits,
    remainingFlexiPersonalisedInterviews,
  } = useSubscription();
  const router = useRouter();
  const [showLimitNotifier, setShowLimitNotifier] = useState(false);
  const [showPersonalisedLimitNotifier, setShowPersonalisedLimitNotifier] =
    useState(false);
  const [isPastInterviewsLoading, setIsPastInterviewsLoading] = useState(true);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [pastInterviewsLimit, setPastInterviewsLimit] = useState(8);
  const [availableInterviewsLimit, setAvailableInterviewsLimit] = useState(8);
  const [micPermission, setMicPermission] = useState<
    "granted" | "denied" | "prompt" | "unknown"
  >("unknown");
  const { isOrgUser, organisationId, isUserLoading } = useUserType();
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);

  useEffect(() => {
    setHasAnimated(false);
  }, []);

  useEffect(() => {
    if (isUserLoading) return;
  }, [isOrgUser, isUserLoading]);

  const handleAnimationComplete = () => {
    setHasAnimated(true);
  };

  const fetchInterviews = async () => {
    if (!user?.id) return;

    const res = await fetch("/api/interviews/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: user.id }),
    });

    const data = await res.json();
    setInterviews(data.interviews || []);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchInterviews();
  }, [user]);

  //subscription expiry validation
  useEffect(() => {
    fetch("/api/subscription/validation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user?.id }),
    }).catch((err) => console.error("validateSubscription API error:", err));
  }, [user?.id]);

  useEffect(() => {
    const fetchFeedbackForPastInterviews = async () => {
      if (!user?.id) {
        setIsPastInterviewsLoading(false);
        return;
      }

      const pastInterviewsRaw: any[] = [];
      interviews.forEach((interview: any) => {
        Object.entries(interview.companies || {}).forEach(
          ([companyName, companyData]: [string, any]) => {
            if (companyData.attempted === true) {
              pastInterviewsRaw.push({
                ...interview,
                company: companyName,
                attempted: true,
                isPast: true,
              });
            }
          }
        );
      });

      if (pastInterviewsRaw.length > 0) {
        const interviewsWithFeedback: any = await Promise.all(
          pastInterviewsRaw.map(async (interview) => {
            try {
              const res = await fetch(
                `/api/feedback/fetchFeedback/${interview.company}/${interview.interviewId}`,
                {
                  headers: {
                    "Content-Type": "application/json",
                    "x-user-id": user.id,
                  },
                }
              );

              if (res.ok) {
                const feedbackData = await res.json();
                return {
                  ...interview,
                  feedback: feedbackData.feedback.feedback,
                };
              }
            } catch (error) {
              console.error(
                `Failed to fetch feedback for interview ${interview.interviewId}`,
                error
              );
            }
            return interview;
          })
        );

        setPastInterviews(interviewsWithFeedback);
      } else {
        setPastInterviews([]);
      }

      // ✅ only stop loading here
      setIsPastInterviewsLoading(false);
    };

    setIsPastInterviewsLoading(true); // reset loading on every trigger
    fetchFeedbackForPastInterviews();
  }, [interviews, user?.id]);

  const availableInterviewsDerived = useMemo(() => {
    const available: any[] = [];
    interviews.forEach((interview: any) => {
      Object.entries(interview.companies || {}).forEach(
        ([companyName, companyData]: [string, any]) => {
          if (companyData.attempted === false) {
            available.push({
              ...interview,
              company: companyName,
              attempted: false,
              isPast: false,
            });
          }
        }
      );
    });
    return available;
  }, [interviews]);

  const handleUpdateRemainingPersonalisedInterviews = useCallback(() => {
    try {
      if (!subscription) return;

      if (
        subscription.remainingPersonalisedInterviews! < 1 &&
        remainingFlexiPersonalisedInterviews! < 1
      ) {
        return;
      }

      let updatedRemainingPersonalisedInterviews =
        subscription.remainingPersonalisedInterviews!;
      let updatedRemainingFlexiPersonalisedInterviews =
        remainingFlexiPersonalisedInterviews!;

      if (subscription.remainingPersonalisedInterviews! > 0) {
        updatedRemainingPersonalisedInterviews =
          subscription.remainingPersonalisedInterviews! - 1;
      } else {
        updatedRemainingFlexiPersonalisedInterviews =
          remainingFlexiPersonalisedInterviews! - 1;
      }

      if (!user?.id) {
        return;
      }
      const response = fetch(
        "/api/subscription/individual/updateSubscription/remainingPersonalisedInterviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": user.id,
          },
          body: JSON.stringify({
            ...subscription,
            remainingPersonalisedInterviews:
              updatedRemainingPersonalisedInterviews,
            remainingFlexiPersonalisedInterviews:
              updatedRemainingFlexiPersonalisedInterviews,
          }),
        }
      );
    } catch (error) {
      console.log("Error setting remaining personalized interviews:", error);
    }
  }, [subscription, user?.id]);

  useEffect(() => {
    // Check current permission state
    if (navigator.permissions) {
      navigator.permissions
        .query({ name: "microphone" as PermissionName })
        .then((result) => {
          setMicPermission(result.state as any);

          result.onchange = () => {
            setMicPermission(result.state as any);
          };
        });
    } else {
      setMicPermission("prompt");
    }
  }, []);

  const requestMicPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermission("granted");
      stream.getTracks().forEach((track) => track.stop());
    } catch (error) {
      console.error("❌ Microphone access denied:", error);
      setMicPermission("denied");
    }
  };

    const handleOpenVoiceAssistant = useCallback(() => {
    if (loading || isUserLoading) return;
  
    const isLimitOver =
      subscription?.remainingPersonalisedInterviews! < 1 &&
      remainingFlexiPersonalisedInterviews! < 1;
  
    if (isLimitOver) {
      setShowPersonalisedLimitNotifier(true);
      setIsAssistantVisible(false);
      return;
    }
  
    // Show instructions modal first
    setShowInstructionsModal(true);
  }, [
    loading,
    isUserLoading,
    subscription,
    remainingFlexiPersonalisedInterviews,
  ]);

  const handleInstructionsGotIt = useCallback(() => {
    setShowInstructionsModal(false);
    setIsAssistantVisible(true);
    requestMicPermission();
  }, []);

  const handleInstructionsClose = useCallback(() => {
    setShowInstructionsModal(false);
  }, []);

  const handleCloseVoiceAssistant = useCallback((interviewCreated: boolean) => {
    setIsAssistantVisible(false);
    if (interviewCreated) {
      fetchInterviews();
    }
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Commet color="#2449A1" size="medium" text="" textColor="" />
      </div>
    );
  }

  const capitalize = (s: string | null | undefined) =>
    (s && s[0].toUpperCase() + s.slice(1)) || "";
  const displayName = capitalize(user?.username) || "User";

  return (
    <div className="p-4 m-5 mx-0 mt-2 md:p-10">

      <div className="w-full mt-2 mb-8">
        <ResumeInterviewSection />
      </div>

      <Banner
        onCreateInterviewClick={handleOpenVoiceAssistant}
        loading={loading}
      />


      <div className="w-full mt-8">
        {!hasAnimated && !isLoading ? (
          <SplitText
            text={`Hello, ${displayName}!`}
            className="text-2xl sm:text-3xl text-primary dark:text-secondary font-semibold text-left"
            delay={100}
            duration={0.6}
            ease="power3.out"
            splitType="chars"
            from={{ opacity: 0, y: 40 }}
            to={{ opacity: 1, y: 0 }}
            threshold={0.1}
            rootMargin="-100px"
            onLetterAnimationComplete={handleAnimationComplete}
          />
        ) : (
          <span className="w-full mt-8 px-4 sm:px-6 lg:px-8">
            <span className="text-2xl sm:text-3xl text-primary dark:text-secondary font-semibold text-left">
              {`Hello, ${displayName}!`}
            </span>
          </span>
        )}
      </div>

      {/* Past Interviews Section */}
      <section className="mt-16 px-4 sm:px-6 lg:px-8">
        <h3 className="text-xl sm:text-2xl font-semibold mb-8 text-gray-900 dark:text-gray-100">
          Past Interviews
        </h3>

        {isPastInterviewsLoading ? (
          <div className="flex justify-center items-center p-5 m-10">
            <CircularProgress
              size="lg"
              className="text-black dark:text-white"
              label="Fetching your past interviews..."
            />
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pastInterviews?.length > 0 ? (
                pastInterviews
                  .slice(0, pastInterviewsLimit)
                  .map((interview: any, index: number) => (
                    <InterviewCard
                      {...interview}
                      key={`past-${interview.interviewId}-${interview.company}-${index}`}
                    />
                  ))
              ) : (
                <p className="text-gray-600 dark:text-gray-400 col-span-full text-center">
                  No past interviews found.
                </p>
              )}
            </div>
            {pastInterviewsLimit < pastInterviews.length && (
              <div className="flex justify-center mt-6">
                <button
                  className="px-4 py-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center gap-2"
                  onClick={() => setPastInterviewsLimit((prev) => prev + 8)}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                  View More
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Available Interviews Section */}
      <section className="mt-12 px-4 sm:px-6 lg:px-8">
        <h3 className="text-xl sm:text-2xl font-semibold mb-8 text-gray-900 dark:text-gray-100">
          Take An Interview
        </h3>

        {isLoading ? (
          <div className="flex justify-center items-center p-5 m-10">
            <CircularProgress
              size="lg"
              className="text-black dark:text-white"
              label="Your interviews on the way! Please wait..."
            />
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {availableInterviewsDerived?.length > 0 ? (
                availableInterviewsDerived
                  .slice(0, availableInterviewsLimit)
                  .map((interview: any, index: number) => (
                    <InterviewCard
                      subscription={subscription}
                      loading={loading}
                      remainingFlexiCredits={remainingFlexiCredits}
                      setShowLimitNotifier={setShowLimitNotifier}
                      {...interview}
                      key={`available-${interview.interviewId}-${interview.company}-${index}`}
                    />
                  ))
              ) : (
                <p className="text-gray-600 dark:text-gray-400 col-span-full text-center">
                  No interviews available.
                </p>
              )}
            </div>
            {availableInterviewsLimit < availableInterviewsDerived.length && (
              <div className="flex justify-center mt-6">
                <button
                  className="px-4 py-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center gap-2"
                  onClick={() =>
                    setAvailableInterviewsLimit((prev) => prev + 8)
                  }
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                  View More
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Voice Assistant Interface */}
      {isAssistantVisible && (
        <VoiceAssistantInterface
          isVisible={isAssistantVisible}
          onClose={handleCloseVoiceAssistant}
          fetchInterviews={fetchInterviews}
          setShowLimitNotifier={setShowLimitNotifier}
          subscription={subscription}
          handleUpdateRemainingPersonalisedInterviews={
            handleUpdateRemainingPersonalisedInterviews
          }
        />
      )}

      {showLimitNotifier && (
        <LimitReachedNotifier
          show={showLimitNotifier}
          onToastShown={() => setShowLimitNotifier(false)}
        />
      )}
      {showPersonalisedLimitNotifier && (
        <InterviewCreateLimitReachedNotifier
          show={showPersonalisedLimitNotifier}
          onToastShown={() => setShowPersonalisedLimitNotifier(false)}
          isOrgUser={isOrgUser}
        />
      )}

      {/* Voice Assistant Instructions Modal */}
      <VoiceAssistantInstructionsModal
        isOpen={showInstructionsModal}
        onClose={handleInstructionsClose}
        onGotIt={handleInstructionsGotIt}
      />
    </div>
  );
};

export default Dashboard;
