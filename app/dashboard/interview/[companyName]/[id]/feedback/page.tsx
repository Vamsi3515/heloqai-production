"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { motion, AnimatePresence, useMotionValue } from "framer-motion";
import {
  CheckCircle2,
  TrendingUp,
  Lightbulb,
  ArrowLeft,
  Download,
  BarChart3,
  Loader2,
  MessageSquare,
  Radar as RadarIcon,
  Columns,
} from "lucide-react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";
import { useSubscription } from "@/hooks/useSubscription";
import LockedFeatureWrapper from "@/components/LockedFeatureWrapper ";
import { useUserType } from "@/components/providers/UserTypeContext";
import html2pdf from "html2pdf.js";

// --- TYPES ---
export type AIFeedbackData = {
  overallSummary: string;
  overallScore: number;
  metrics: {
    fluency: number;
    clarity: number;
    relevance: number;
    confidence: number;
  };
  strengths: string[];
  improvements: string[];
  questionBreakdown: Array<{
    question: string;
    yourAnswer: string;
    aiFeedback: string;
  }>;
  suggestions: string[];
};

interface AIFeedbackPageProps {
  orgId?: string;
  mode?: string;
}

// --- UI COMPONENTS ---

const Skeleton: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div
    className={`animate-pulse rounded-2xl bg-slate-200 dark:bg-gray-800 ${className}`}
  />
);

const AnimatedScoreRing: React.FC<{ value: number }> = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) return;
    const duration = 1500;
    const incrementTime = duration / end;

    const timer = setInterval(() => {
      start += 1;
      setDisplayValue(start);
      if (start === end) clearInterval(timer);
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="relative h-40 w-40">
      <svg className="absolute inset-0" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          className="stroke-current text-slate-200 dark:text-gray-700"
          strokeWidth="10"
          fill="transparent"
        />
        <motion.circle
          cx="50"
          cy="50"
          r="45"
          className="stroke-current text-purple-600 dark:text-purple-500"
          strokeWidth="10"
          fill="transparent"
          strokeDasharray="283"
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          initial={{ strokeDashoffset: 283 }}
          animate={{ strokeDashoffset: 283 - (value / 100) * 283 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-4xl font-extrabold text-slate-800 dark:text-white">
          {displayValue}%
        </span>
      </div>
    </div>
  );
};

const FeedbackCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  items: string[];
  delay?: number;
}> = ({ icon, title, items, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 p-6 shadow-sm"
  >
    <div className="mb-4 flex items-center gap-3">
      {icon}
      <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
    </div>
    <ul className="space-y-3 text-sm text-slate-600 dark:text-gray-400">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3">
          <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-purple-500"></span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  </motion.div>
);

const ProgressBar: React.FC<{ label: string; value: number }> = ({
  label,
  value,
}) => (
  <div className="w-full">
    <div className="flex justify-between items-center mb-1">
      <span className="text-sm font-medium text-slate-700 dark:text-gray-300">
        {label}
      </span>
      <span className="text-sm font-bold text-slate-900 dark:text-white">
        {value}%
      </span>
    </div>
    <div className="w-full bg-slate-200 dark:bg-gray-700 rounded-full h-2.5">
      <motion.div
        className="bg-purple-600 h-2.5 rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
      />
    </div>
  </div>
);

const ToggleSwitch: React.FC<{ isToggled: boolean; onToggle: () => void }> = ({
  isToggled,
  onToggle,
}) => (
  <button
    onClick={onToggle}
    className="relative inline-flex items-center h-6 rounded-full w-11 transition-colors bg-slate-300 dark:bg-gray-700"
  >
    <span
      className={`${
        isToggled ? "translate-x-6" : "translate-x-1"
      } inline-block w-4 h-4 transform bg-white rounded-full transition-transform`}
    />
  </button>
);

// --- MAIN PAGE COMPONENT ---
const AIFeedbackPage: React.FC<AIFeedbackPageProps> = ({ orgId, mode }) => {
  const router = useRouter();
  const params = useParams() as { id: string; companyName?: string };
  const { id, companyName } = params;
  const { user } = useUser();
  const { subscription, loading: subscriptionLoading } = useSubscription();

  const [feedback, setFeedback] = useState<AIFeedbackData | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState<"radar" | "progress">("radar");

  // --- Locking Logic ---
  const planId = subscription?.planId.toLocaleLowerCase();
  const isStrengthsLocked = planId === "kickstarter";
  const isMetricsLocked = planId === "kickstarter";
  const isAnalysisLocked = planId === "kickstarter" || planId === "learner";
  const { isOrgUser, organisationId, isUserLoading } = useUserType();

  useEffect(() => {
    const run = async () => {
      if (!id || !user?.id) return;
      try {
        // URL-encode the company name to match Firebase document naming convention
        const encodedCompanyName = encodeURIComponent(companyName ?? "general");
        const res = await fetch(
          `/api/feedback/fetchFeedback/${encodedCompanyName}/${id}`,
          {
            headers: { "x-user-id": user.id },
          }
        );
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setFeedback(data.feedback.feedback as AIFeedbackData);
      } catch (e) {
        console.error("Failed to fetch feedback", e);
      } finally {
        setTimeout(() => setLoading(false), 500);
      }
    };
    run();
  }, [id, companyName, user?.id]);

  //subscription expiry validation
  useEffect(() => {
    fetch("/api/subscription/validation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user?.id }),
    }).catch((err) => console.error("validateSubscription API error:", err));
  }, [user?.id]);

  const metricData = useMemo(() => {
    if (!feedback) return [];
    const { fluency, clarity, relevance, confidence } = feedback.metrics;
    return [
      { metric: "Fluency", value: fluency },
      { metric: "Clarity", value: clarity },
      { metric: "Relevance", value: relevance },
      { metric: "Confidence", value: confidence },
    ];
  }, [feedback]);

  const onDownload = () => window.print();

  const handleDownloadPDF = () => {
    console.log("Downloading PDF...");
    const element = document.getElementById("feedback-section");
    if (element) {
      element.classList.add("pdf-fallback-colors");

      html2pdf()
        .set({
          margin: 0.5,
          filename: "interview-feedback.pdf",
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
        })
        .from(element)
        .save()
        .finally(() => {
          element.classList.remove("pdf-fallback-colors");
        });
    }
  };

  return (
    <div id="feedback-section">
      <main className="min-h-screen bg-slate-50 dark:bg-gray-950 text-slate-700 dark:text-gray-300 px-4 py-8 sm:px-6 lg:px-10">
        <AnimatePresence>
          {loading || subscriptionLoading ? (
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-3">
              <Skeleton className="h-64 lg:col-span-1" />
              <Skeleton className="h-64 lg:col-span-2" />
              <Skeleton className="h-80 lg:col-span-3" />
              <Skeleton className="h-64 lg:col-span-3" />
            </div>
          ) : feedback ? (
            <div className="mx-auto max-w-7xl">
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl">
                    Your Interview Analysis
                  </h1>
                  <p className="mt-1 text-base text-slate-500 dark:text-gray-400">
                    Target company:{" "}
                    <span className="font-medium text-purple-600 dark:text-purple-400">
                      {decodeURIComponent(companyName || "")}
                    </span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800/50 px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 shadow-sm hover:bg-slate-100 dark:hover:bg-gray-800"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    onClick={onDownload}
                    className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-purple-700"
                  >
                    <Download className="h-4 w-4" /> Download PDF
                  </button>
                </div>
              </motion.div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
                {/* Left Column */}
                <div className="flex flex-col gap-6 lg:col-span-1">
                  <LockedFeatureWrapper
                    isLocked={isStrengthsLocked}
                    title="Strengths"
                  >
                    <FeedbackCard
                      icon={<CheckCircle2 />}
                      title="Strengths"
                      items={feedback.strengths}
                      delay={0.2}
                    />
                  </LockedFeatureWrapper>

                  <FeedbackCard
                    icon={<TrendingUp className="h-6 w-6 text-amber-500" />}
                    title="Areas for Improvement"
                    items={feedback.improvements}
                    delay={0.3}
                  />
                  <FeedbackCard
                    icon={<Lightbulb className="h-6 w-6 text-cyan-500" />}
                    title="Actionable Suggestions"
                    items={feedback.suggestions}
                    delay={0.4}
                  />
                </div>

                {/* Right Column */}
                <div className="flex flex-col gap-6 lg:col-span-2">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="grid grid-cols-1 gap-6 sm:grid-cols-2"
                  >
                    <div className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 p-6 shadow-sm flex flex-col items-center justify-center text-center">
                      <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                        Overall Score
                      </h3>
                      <AnimatedScoreRing value={feedback.overallScore} />
                      <p className="mt-4 text-sm text-slate-600 dark:text-gray-400">
                        {feedback.overallSummary}
                      </p>
                    </div>

                    <LockedFeatureWrapper
                      isLocked={isMetricsLocked}
                      title="Key Metrics"
                    >
                      <div className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                            Key Metrics
                          </h3>
                          <div className="flex items-center gap-3">
                            <div className="relative group">
                              <RadarIcon
                                size={16}
                                className={
                                  chartView === "radar"
                                    ? "text-purple-600 dark:text-purple-400"
                                    : "text-slate-400 dark:text-gray-500"
                                }
                              />
                              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded-md px-2 py-1 whitespace-nowrap pointer-events-none">
                                Radar View
                              </span>
                            </div>
                            <div className="relative group">
                              <ToggleSwitch
                                isToggled={chartView === "progress"}
                                onToggle={() =>
                                  setChartView(
                                    chartView === "radar" ? "progress" : "radar"
                                  )
                                }
                              />
                              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded-md px-2 py-1 whitespace-nowrap pointer-events-none">
                                {chartView === "radar"
                                  ? "Switch to Progress View"
                                  : "Switch to Radar View"}
                              </span>
                            </div>
                            <div className="relative group">
                              <Columns
                                size={16}
                                className={
                                  chartView === "progress"
                                    ? "text-purple-600 dark:text-purple-400"
                                    : "text-slate-400 dark:text-gray-500"
                                }
                              />
                              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded-md px-2 py-1 whitespace-nowrap pointer-events-none">
                                Progress View
                              </span>
                            </div>
                          </div>
                        </div>
                        <AnimatePresence mode="wait">
                          {chartView === "radar" ? (
                            <motion.div
                              key="radar"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.3 }}
                            >
                              <ResponsiveContainer width="100%" height={220}>
                                <RadarChart
                                  data={metricData}
                                  cx="50%"
                                  cy="50%"
                                  outerRadius="80%"
                                >
                                  <PolarGrid
                                    stroke="rgba(0, 0, 0, 0.1)"
                                    className="dark:stroke-[rgba(255,255,255,0.2)]"
                                  />
                                  <PolarAngleAxis
                                    dataKey="metric"
                                    tick={{
                                      fill: "var(--text-color, #334155)",
                                      fontSize: 12,
                                    }}
                                    className="dark:tick-[fill:white]"
                                  />
                                  <Radar
                                    dataKey="value"
                                    stroke="#8b5cf6"
                                    fill="#8b5cf6"
                                    fillOpacity={0.6}
                                  />
                                </RadarChart>
                              </ResponsiveContainer>
                            </motion.div>
                          ) : (
                            <motion.div
                              key="progress"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="flex flex-col justify-center gap-4 h-[220px]"
                            >
                              {metricData.map((metric, i) => (
                                <ProgressBar
                                  key={i}
                                  label={metric.metric}
                                  value={metric.value}
                                />
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </LockedFeatureWrapper>
                  </motion.div>

                  <LockedFeatureWrapper
                    isLocked={isAnalysisLocked}
                    title="Question-by-Question Analysis"
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.5 }}
                      className="rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 p-6 shadow-sm"
                    >
                      <div className="mb-4 flex items-center gap-3">
                        <MessageSquare className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                          Question-by-Question Analysis
                        </h3>
                      </div>
                      <div className="space-y-4">
                        {feedback.questionBreakdown.map((q, i) => (
                          <details
                            key={i}
                            className="group rounded-xl border border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900/50 p-4 transition-colors hover:bg-slate-100 dark:hover:bg-gray-800/50"
                          >
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-slate-800 dark:text-gray-300">
                              <span className="flex items-center gap-3">
                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white dark:bg-gray-700 text-xs text-slate-700 dark:text-white border border-slate-200 dark:border-gray-600">
                                  {i + 1}
                                </span>
                                {q.question}
                              </span>
                              <span className="text-xs text-slate-500 dark:text-gray-500 transition group-open:rotate-180">
                                ▼
                              </span>
                            </summary>
                            <div className="mt-4 space-y-3 border-t border-slate-200 dark:border-gray-800 pt-4 text-sm">
                              <div>
                                <div className="mb-1 text-xs uppercase tracking-wide text-slate-500 dark:text-gray-500">
                                  Your Answer
                                </div>
                                <div className="rounded-lg bg-white dark:bg-gray-800 p-3 text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-gray-700">
                                  {q.yourAnswer}
                                </div>
                              </div>
                              <div>
                                <div className="mb-1 text-xs uppercase tracking-wide text-slate-500 dark:text-gray-500">
                                  AI Feedback
                                </div>
                                <div className="rounded-lg border border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 p-3 text-emerald-800 dark:text-emerald-300">
                                  {q.aiFeedback}
                                </div>
                              </div>
                            </div>
                          </details>
                        ))}
                      </div>
                    </motion.div>
                  </LockedFeatureWrapper>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 p-10 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600 dark:text-purple-500" />
              <p className="text-base text-slate-500 dark:text-gray-400">
                Feedback report not found or could not be loaded.
              </p>
              <button
                onClick={() => router.push("/dashboard")}
                className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-800/50 px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 shadow-sm hover:bg-slate-100 dark:hover:bg-gray-800"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Dashboard
              </button>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AIFeedbackPage;
