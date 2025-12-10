"use client";

import React, { useState, useRef } from "react";
import {
  FileText,
  UploadCloud,
  Loader2,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUser } from "@clerk/nextjs";
import { addToast } from "@heroui/react";

interface ResumeInterviewSectionProps {
  subscription: any;
  remainingFlexiPersonalisedInterviews: number;
  handleUpdateRemainingPersonalisedInterviews: () => void;
}

export default function ResumeInterviewSection({
  subscription,
  remainingFlexiPersonalisedInterviews,
  handleUpdateRemainingPersonalisedInterviews,
}: ResumeInterviewSectionProps) {
  const [isHovering, setIsHovering] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [companiesInput, setCompaniesInput] = useState("");
  const [durationOption, setDurationOption] = useState<string>("5");
  const [customDuration, setCustomDuration] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useUser();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File is too large. Please upload a resume under 5MB.");
      return;
    }

    setIsUploading(true);

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch("/api/resume/upload", {
        method: "POST",
        body: form,
      });

      if (!res.ok) throw new Error("Upload failed");
      const json = await res.json();
      if (json.error) throw new Error(json.error);

      const text = json.text as string;
      setExtractedText(text);
      // open options modal for companies & duration
      setShowOptionsModal(true);
    } catch (err: any) {
      console.error(err);
      addToast({
        title: "Upload failed",
        description: err?.message || "Could not process resume",
        variant: "bordered",
        color: "danger",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleCreateFromResume = async () => {
    if (!extractedText) return;
    const companies = companiesInput;
    const duration =
      durationOption === "custom"
        ? Number(customDuration || 5)
        : Number(durationOption);

    setIsProcessing(true);
    // Update remaining personalized interviews token when analysis starts
    handleUpdateRemainingPersonalisedInterviews();
    try {
      // 1) ask server to generate strict JSON preferences from resume + user prefs
      const res = await fetch("/api/resume/create-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: extractedText,
          companies,
          duration,
          type: "mixed",
        }),
      });

      const js = await res.json();
      if (!res.ok || js.error)
        throw new Error(js.error || "AI generation failed");

      const preferences = js.preferences;
      if (!preferences) throw new Error("No preferences returned from AI");

      // 2) send preferences to existing endpoint to persist interviews (same as voice assistant flow)
      const combinedPromise = fetch("/api/gemini/jsonresponse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: user?.id, preferences }),
      });

      addToast({
        title: "Creating interviews",
        description: "HeloqAI is generating interviews from your resume...",
        variant: "bordered",
        color: "primary",
        promise: combinedPromise,
      });

      const final = await combinedPromise;
      if (!final.ok) throw new Error("Interview creation failed");

      // parse response to get the persisted conversationId so we can optimistically update UI
      let finalJson: any = {};
      try {
        finalJson = await final.json();
      } catch (e) {
        console.warn("Failed to parse jsonresponse response", e);
      }

      const conversationId =
        finalJson?.conversationId ||
        finalJson?.conversationID ||
        finalJson?.id ||
        null;

      // build a lightweight optimistic interview object matching /api/interviews/create shape
      const optimisticInterview = {
        interviewId: conversationId || `local-${Date.now()}`,
        ...preferences,
        createdAt: new Date().toISOString(),
      } as any;

      addToast({
        title: "Success",
        description: "Interviews created successfully.",
        variant: "bordered",
        color: "success",
      });
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
      setShowOptionsModal(false);
      setExtractedText(null);
      setCompaniesInput("");
      setCustomDuration("");

      // Notify other parts of the app that interviews have been created so they can refresh.
      // Include the newly-created interview object so listeners can optimistically append it.
      try {
        if (
          typeof window !== "undefined" &&
          typeof CustomEvent === "function"
        ) {
          window.dispatchEvent(
            new CustomEvent("interviewsUpdated", {
              detail: { newInterviews: [optimisticInterview] },
            })
          );
        }
      } catch (e) {
        console.warn("Could not dispatch interviewsUpdated event", e);
      }
    } catch (err: any) {
      console.error(err);
      addToast({
        title: "Error",
        description: err?.message || "Could not create interviews",
        variant: "bordered",
        color: "danger",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <section
      className={cn(
        "relative w-full rounded-2xl p-1", // Thin padding for the gradient border effect
        "bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)]", // Gradient Border
        "shadow-md hover:shadow-xl transition-all duration-300 group"
      )}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <style>{`
        @keyframes slide {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        .bg-size-200 { background-size: 200% 100%; }
        .animate-slide { animation: slide 2.5s linear infinite; }
      `}</style>
      {/* Inner Content Container - Handles the solid background */}
      <div className="w-full h-full bg-white dark:bg-[#1A1C20] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        {/* Left Content */}
        <div className="z-10 space-y-4 max-w-2xl relative">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 px-2 py-1 rounded-md">
              New Feature
            </span>
          </div>

          <div>
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white leading-tight">
              Resume-Based Interview
            </h3>
            <p className="mt-2 text-gray-600 dark:text-gray-400 text-base sm:text-lg font-light">
              Upload your resume and let AI generate a customized interview
              based on your unique skills and experience.
            </p>
          </div>
        </div>

        {/* Right Action Area */}
        <div className="z-10 flex flex-col items-center gap-3 shrink-0">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx"
            className="hidden"
          />

          <button
            onClick={handleButtonClick}
            disabled={isUploading || uploadSuccess}
            className={cn(
              "relative px-8 py-3.5 rounded-xl font-bold shadow-lg flex items-center gap-3 transition-all duration-300 transform active:scale-95",
              uploadSuccess
                ? "bg-green-500 text-white"
                : "bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)] text-white hover:opacity-90"
            )}
          >
            {isUploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : uploadSuccess ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <UploadCloud className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
            )}
            <span>
              {isUploading
                ? "Analyzing..."
                : uploadSuccess
                ? "Ready!"
                : "Upload Resume"}
            </span>
          </button>

          {!uploadSuccess && (
            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wide">
              PDF, DOCX (Max 5MB)
            </p>
          )}
        </div>

        {/* Subtle Background Decorations (Watermark style) */}
        <FileText className="absolute -right-6 -bottom-8 w-48 h-48 text-gray-100 dark:text-gray-800/50 rotate-12 pointer-events-none" />

        {/* Hover Effect Glow */}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-r from-purple-500/5 to-blue-500/5 pointer-events-none transition-opacity duration-500",
            isHovering ? "opacity-100" : "opacity-0"
          )}
        />
      </div>

      {/* Options Modal */}
      {showOptionsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Resume Preferences
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Customize the interview to be generated from your resume.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Preferred Companies
                </label>
                <input
                  value={companiesInput}
                  onChange={(e) => setCompaniesInput(e.target.value)}
                  className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-[var(--brand-gradient-start)] focus:border-transparent transition"
                  placeholder="e.g. Google, Meta, Netflix"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Interview Duration
                </label>
                <div className="flex gap-2 items-center">
                  <select
                    value={durationOption}
                    onChange={(e) => setDurationOption(e.target.value)}
                    className="p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-[var(--brand-gradient-start)] focus:border-transparent transition flex-grow"
                  >
                    <option value="5">5 minutes</option>
                    <option value="10">10 minutes</option>
                    <option value="20">20 minutes</option>
                    <option value="custom">Custom</option>
                  </select>
                  {durationOption === "custom" && (
                    <input
                      type="number"
                      min={1}
                      value={customDuration}
                      onChange={(e) => setCustomDuration(e.target.value)}
                      placeholder="mins"
                      className="p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white w-24 focus:ring-2 focus:ring-[var(--brand-gradient-start)] focus:border-transparent transition"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-8">
              <button
                className="px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                onClick={() => setShowOptionsModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[var(--brand-gradient-start)] to-[var(--brand-gradient-end)] hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleCreateFromResume}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating...</span>
                  </div>
                ) : (
                  "Create Interviews"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Processing overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-lg">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 border-4 border-purple-200 dark:border-purple-800 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-purple-500 rounded-full animate-spin"></div>
          </div>
          <p className="mt-6 text-lg font-semibold text-gray-800 dark:text-gray-200">
            HeloqAI is building your interview...
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            This may take a moment.
          </p>
        </div>
      )}
    </section>
  );
}
