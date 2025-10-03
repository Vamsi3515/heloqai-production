"use client";

import React, { useState } from "react";
import dayjs from "dayjs";
import Image from "next/image";
import { getCompanyCover, toDate } from "@/lib/utils";
import Link from "next/link";
import TechIcons from "./TechIcons";
import {
  BadgeCheck,
  Briefcase,
  Clock,
  Star,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { InterviewCardProps } from "@/types";

const InterviewCard = ({
  subscription,
  loading,
  setShowLimitNotifier,
  company,
  attempted,
  remainingFlexiCredits,
  ...interview
}: InterviewCardProps) => {
  const router = useRouter();

  const feedback = interview?.feedback;
  const normalizedType = /mix/gi.test(interview.type)
    ? "Mixed"
    : interview.type;
  const formattedDate = dayjs(
    toDate(feedback?.createdAt) || toDate(interview?.createdAt) || new Date()
  ).format("MMM D, YYYY");

  const handleTakeInterview = (companyName: string, conversationId: string) => {
    if (loading) return;
    if (
      (subscription?.remainingInterviews ?? 0) < 1 &&
      (remainingFlexiCredits ?? 0) < 1
    ) {
      setShowLimitNotifier(true);
      return;
    }
    router.push(`/dashboard/interview/${companyName}/${conversationId}`);
  };

  const handleViewFeedback = (companyName: string, conversationId: string) => {
    router.push(
      `/dashboard/interview/${companyName}/${conversationId}/feedback`
    );
  };

  const [imgSrc, setImgSrc] = useState(getCompanyCover(company.toLowerCase()));

  const StatItem = ({
    icon,
    text,
  }: {
    icon: React.ReactNode;
    text: React.ReactNode;
  }) => (
    <div className="flex items-center gap-2 text-sm text-text-secondary">
      {icon}
      <p className="theme-text">{text}</p>
    </div>
  );

  return (
    <div className="card">
      {/* Card Header */}
      <div className="card-head">
        <div className="absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg badge">
          <p className="badge">{normalizedType}</p>
        </div>
        <div className="flex flex-col items-start pl-0 ml-0 w-fit">
                  <div className="flex flex-col items-center pl-0 ml-0 w-fit">
          <div className="bg-white rounded-full overflow-hidden size-[65px] flex-shrink-0">
            <Image
              src={imgSrc}
              alt={`${company} logo`}
              width={90}
              height={90}
              className="rounded-full object-cover"
              onError={() => setImgSrc("/covers/not-available.avif")}
            />
          </div>
          <p className="mt-2 text-sm font-medium text-center text-gray-700 dark:text-gray-200 capitalize truncate w-[90px]">
            {company}
          </p>
        </div>
                </div>
        <h4 className="mt-4 text-lg font-semibold theme-text capitalize truncate">
          {interview.role} Interview
        </h4>

        {/* --- THIS IS THE CORRECTED RESPONSIVE GRID --- */}
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 w-full">
          <StatItem icon={<Calendar size={14} />} text={formattedDate} />
          <StatItem
            icon={<Star size={14} />}
            text={
              <>
                {feedback?.overallScore ?? "---"}
                <span className="text-text-secondary">/100</span>
              </>
            }
          />
          <StatItem
            icon={<Clock size={14} />}
            text={interview.duration || "N/A"}
          />
          <StatItem
            icon={<TrendingUp size={14} />}
            text={interview.experience || "N/A"}
          />
        </div>
        {/* --- END OF CORRECTED GRID --- */}
      </div>

      {/* Card Footer */}
      <div className="card-bottom mt-auto">
        <TechIcons techStack={interview.techstack} />
        {feedback ? (
          <button
            onClick={() => handleViewFeedback(company, interview.interviewId)}
            className="card-btn cursor-pointer flex-shrink-0"
          >
            View Feedback
          </button>
        ) : (
          <button
            onClick={() => handleTakeInterview(company, interview.interviewId)}
            className="card-btn cursor-pointer flex-shrink-0"
          >
            Take Interview
          </button>
        )}
      </div>
    </div>
  );
};

export default InterviewCard;
