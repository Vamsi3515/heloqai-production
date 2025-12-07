"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Agent from "./Agent";
import UserAvatar from "./UserAvatar";
import DotLoader from "./DotLoader";
import { cn, formatTranscript } from "@/lib/utils";
import { useRouter, useParams } from "next/navigation";
import { useAuth, useUser } from "@clerk/nextjs";
import { useInterview } from "@/hooks/useInterview";
import { startMicStream, stopMicStream, playAudio } from "@/lib/audio";
import { motion } from "framer-motion";
import TechIcons from "./TechIcons";
import {
  addToast,
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDraggable,
} from "@heroui/react";
import { AIFeedbackData } from "@/types";
import { useSubscription } from "@/hooks/useSubscription";
import LimitReachedNotifier from "./InterviewLimitReachedNotifier";
import { useDeviceType } from "@/hooks/useDeviceType";
interface ChatMessage {
  role: "user" | "model";
  parts: { text: string }[];
}

enum CallStatus {
  INACTIVE = "INACTIVE",
  CONNECTING = "CONNECTING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface AgentInterviewProps {
  orgId?: string;
  mode?: string;
  isOrgUser: boolean;
  organisationId: string | null;
  isUserLoading: boolean;
}

const AgentInterview: React.FC<AgentInterviewProps> = ({ orgId, mode, isOrgUser, organisationId, isUserLoading }) => {
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [displayMessages, setDisplayMessages] = useState<string[]>([]);
  const [geminiChatHistory, setGeminiChatHistory] = useState<ChatMessage[]>([]);
  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [isProcessingInput, setIsProcessingInput] = useState(false);
  const [isSpeechLoading, setIsSpeechLoading] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState<string>("");
  const currentTranscriptRef = useRef<string>("");
  const [isInterviewEnd, setIsInterviewEnd] = useState(false);
  const [feedback, setFeedback] = useState<AIFeedbackData | null>(null);
  const {
    subscription,
    isSubscribed,
    usage,
    role,
    loading: isSubsciptionLoading,
    remainingFlexiCredits,
  } = useSubscription();
  const [showLimitNotifier, setShowLimitNotifier] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialSetupCompleteRef = useRef(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioPlayingRef = useRef(false);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const handleUserTurnRef = useRef<(() => void) | null>(null);
  const handleAgentTurnRef = useRef<((text: string) => void) | null>(null);
  const currentPlayingAudioRef = useRef<HTMLAudioElement | null>(null);
  const [showEndCallConfirm, setShowEndCallConfirm] = useState(false);
  const targetRef = React.useRef<HTMLElement>(null!);
  const { moveProps } = useDraggable({
    targetRef,
    isDisabled: !showEndCallConfirm,
  });

  const { userId } = useAuth();
  const { user } = useUser();
  const { id, companyName } = useParams();
  const router = useRouter();
  const { interview, loading, error } = useInterview(
    id as string,
    userId || undefined
  );

  const [timeLeft, setTimeLeft] = useState(0);
  const [timerStarted, setTimerStarted] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const feedbackGeneratedRef = useRef(false);
  const [isTimeOut, setIsTimeOut] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isFeedbackGenerating, setIsFeedbackGenerating] = useState(false);
  const interviewContainerRef = useRef<HTMLDivElement>(null);
  const [showCaptions, setShowCaptions] = useState(true);
  const systemPromptRef = useRef<string | null>(null);
  const deviceType = useDeviceType();

  const stopAllAudio = useCallback(() => {
    if (currentPlayingAudioRef.current) {
      currentPlayingAudioRef.current.pause();
      currentPlayingAudioRef.current.currentTime = 0;
      if (currentPlayingAudioRef.current.src) {
        URL.revokeObjectURL(currentPlayingAudioRef.current.src);
      }
      currentPlayingAudioRef.current = null;
    }
    stopMicStream();
  }, []);

  useEffect(() => {
    if (subscription) {
      console.log("Subscription log: ", subscription);
    }
  }, [subscription]);

  //subscription expiry validation
  useEffect(() => {
    fetch("/api/subscription/validation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user?.id }),
    }).catch((err) => console.error("validateSubscription API error:", err));
  }, [user?.id]);

  useEffect(() => {
    if (!timerStarted || timeLeft <= 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          stopMicStream();
          setIsAgentSpeaking(false);
          stopAllAudio();
          setIsTimeOut(true);
          setCallStatus(CallStatus.FINISHED);

          if (currentPlayingAudioRef.current) {
            currentPlayingAudioRef.current.pause();
            currentPlayingAudioRef.current.currentTime = 0;
            currentPlayingAudioRef.current = null;
          }

          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current!);
  }, [timerStarted]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }
      stopMicStream();
    };
  }, []);

  useEffect(() => {
    setIsInterviewEnd(false);
  }, []);

  // --- Full-Screen Logic ---
  const handleFullScreenChange = () => {
    setIsFullScreen(!!document.fullscreenElement);
  };

  const toggleFullScreen = () => {
    if (!interviewContainerRef.current) return;

    if (!isFullScreen) {
      interviewContainerRef.current.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  useEffect(() => {
    document.addEventListener("fullscreenchange", handleFullScreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullScreenChange);
    };
  }, []);

  const stopInterview = useCallback(async () => {
    console.log("stopInterview called.");
    exitFullScreen();
    if (feedbackGeneratedRef.current) {
      console.log(
        "Feedback generation already initiated or completed for this session. Skipping redundant call."
      );
      return;
    }

    feedbackGeneratedRef.current = true;

    try {
      console.log("Stopping interview...");
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      stopMicStream();
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);

      setIsInterviewEnd(true);
      setIsAgentSpeaking(false);
      setIsUserSpeaking(false);
      setIsProcessingInput(false);
      setIsSpeechLoading(false);
      isInitialSetupCompleteRef.current = false;

      const formattedTranscript = formatTranscript(geminiChatHistory);

      const feedbackPrompt = `
        You are an AI feedback assistant on the EloquAI platform.
        Your task is to analyze the mock interview transcript and generate constructive feedback for the user.

        Here is the **interview transcript**:
        ${formattedTranscript}

        ---
        Now generate feedback strictly in the below JSON format (no extra text or explanation):

        {
          "overallSummary": "...",
          "overallScore": 0 to 100,
          "metrics": {
            "fluency": 0 to 10,
            "clarity": 0 to 10,
            "relevance": 0 to 10,
            "confidence": 0 to 10
          },
          "strengths": ["..."],
          "improvements": ["..."],
          "questionBreakdown": [
            {
              "question": "...",
              "yourAnswer": "...",
              "aiFeedback": "..."
            }
          ],
          "suggestions": ["..."]
        }
      `;

      setIsFeedbackGenerating(true);
      const feedbackGenerationPromise = (async () => {
        console.log("calling api for interview...");
        const finalFeedback = await fetch("/api/interviews/generatefeedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: user?.id,
            conversationId: id,
            history: [
              ...geminiChatHistory,
              {
                role: "user",
                parts: [{ text: feedbackPrompt }],
              },
            ],
          }),
        });

        console.log("Final feedback : ", finalFeedback);

        const result = await finalFeedback.json();
        const response = result.response;
        console.log("Feedback : ", response);

        const match = response.match(/\{[\s\S]*\}/);
        if (!match) {
          throw new Error("No valid JSON found in Gemini response.");
        }

        const parsedFeedback = JSON.parse(match[0]);
        console.log("Parsed Feedback : ", parsedFeedback);

        setFeedback(parsedFeedback);

        const feedbackCreateRes = await fetch("/api/feedback/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: user?.id,
            conversationId: id,
            feedback: parsedFeedback,
            companyName: companyName,
          }),
        });

        try {
          if (feedbackCreateRes.ok) {
            // Notify dashboard to update this conversation's company attempted flag optimistically
            if (typeof window !== "undefined" && typeof CustomEvent === "function") {
              try {
                window.dispatchEvent(
                  new CustomEvent("interviewsUpdated", {
                    detail: { attempted: { interviewId: id, companyName } },
                  })
                );
              } catch (e) {
                console.warn("Could not dispatch interviewsUpdated attempted event", e);
              }
            }
          }
        } catch (e) {
          console.warn("Error handling feedback create response", e);
        }
      })();

      addToast({
        title: "AI is generating feedback for you",
        description: "Hold on! We’re preparing your interview feedback.",
        variant: "bordered",
        color: "primary",
        promise: feedbackGenerationPromise,
        classNames: {
          base: "z-10",
          title: "font-semibold text-lg",
          description: "text-sm text-gray-500",
        },
      });

      await feedbackGenerationPromise;
      setIsFeedbackGenerating(false);

      console.log("Interview ended. Navigating to feedback.");
      if (isOrgUser){
        router.push(`/org/${organisationId}/dashboard/interview/${companyName}/${id}/feedback`);
      }else{
        router.push(`/dashboard/interview/${companyName}/${id}/feedback`);
      }
    } catch (error) {
      console.error("Error creating feedback:", error);
      feedbackGeneratedRef.current = false;
      setIsFeedbackGenerating(false);
      addToast({
        title: "Error creating feedback",
        description:
          "We're sorry! Our AI was unable to generate your feedback. Please retake your interview.",
        variant: "bordered",
        color: "danger",
        classNames: {
          base: "z-10",
          title: "font-semibold text-lg",
          description: "text-sm text-gray-500",
        },
      });
    }
  }, [router, id, geminiChatHistory, user]);

  // const handleAgentTurn = useCallback(async (geminiResponseText: string) => {
  //   if (audioPlayingRef.current || isAgentSpeaking) {
  //     console.log("Audio already playing or agent speaking, skipping new response.");
  //     return;
  //   }

  //   setIsAgentSpeaking(true);
  //   setIsSpeechLoading(false);
  //   audioPlayingRef.current = true;

  //   setDisplayMessages(prev => [...prev, `AI: ${geminiResponseText}`]);

  //   try {
  //     const res = await fetch("/api/elevenlabs/interviewResponse", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ text: geminiResponseText }),
  //     });

  //     if (!res.ok) {
  //       const errorText = await res.text();
  //       throw new Error(`ElevenLabs API failed: ${res.status} - ${errorText}`);
  //     }

  //     const audioData = await res.blob();
  //     await playAudio(audioData);

  //   } catch (error) {
  //     console.error("Error playing agent message via ElevenLabs:", error);
  //     setDisplayMessages(prev => [...prev, "Error: Failed to play AI response. Please check your network."]);
  //   } finally {
  //     setIsAgentSpeaking(false);
  //     audioPlayingRef.current = false;

  //     if (geminiResponseText.match(/goodbye|we'll reach you|thank you for your time|interview ends/i)) {
  //       console.log("AI signaled interview end.");
  //       setCallStatus(CallStatus.FINISHED);
  //     } else {
  //       console.log("AI finished speaking. Attempting to start user turn with small delay.");
  //       setTimeout(() => {
  //         if (handleUserTurnRef.current && callStatus === CallStatus.ACTIVE) {
  //           handleUserTurnRef.current();
  //         }
  //       }, 500);
  //     }
  //   }
  // }, [callStatus]);

  const handleAgentTurn = useCallback(
    async (geminiResponseText: string) => {
      if (callStatus === CallStatus.FINISHED || isTimeOut) {
        return;
      }

      if (audioPlayingRef.current || isAgentSpeaking) {
        console.log(
          "Audio already playing or agent speaking, skipping new response."
        );
        return;
      }

      setIsAgentSpeaking(true);
      setIsSpeechLoading(false);
      audioPlayingRef.current = true;

      setDisplayMessages((prev) => [...prev, `AI: ${geminiResponseText}`]);

      try {
        const res = await fetch("/api/google-tts/interview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: geminiResponseText }),
        });

        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(
            `Google TTS API failed: ${res.status} - ${errorText}`
          );
        }

        const audioData = await res.blob();
        await playAudio(audioData);
      } catch (error) {
        console.error("Error playing agent message via Google TTS:", error);
        setDisplayMessages((prev) => [
          ...prev,
          "Error: Failed to play AI response. Please check your network.",
        ]);
      } finally {
        setIsAgentSpeaking(false);
        audioPlayingRef.current = false;

        if (
          geminiResponseText.match(
            /goodbye|we'll reach you|thank you for your time|interview ends/i
          )
        ) {
          console.log("AI signaled interview end.");
          setCallStatus(CallStatus.FINISHED);
        } else {
          console.log(
            "AI finished speaking. Attempting to start user turn with small delay."
          );
          setTimeout(() => {
            if (handleUserTurnRef.current && callStatus === CallStatus.ACTIVE) {
              handleUserTurnRef.current();
            }
          }, 500);
        }
      }
    },
    [callStatus]
  );

  useEffect(() => {
    handleAgentTurnRef.current = handleAgentTurn;
  }, [handleAgentTurn]);

  const sendPromptToGemini = useCallback(
    async (promptText: string) => {
      setIsSpeechLoading(true);

      if (
        !promptText.trim() ||
        promptText === "User said nothing, ending turn."
      ) {
        console.log(
          "Empty or invalid transcript received. Prompting user to speak again."
        );
        setDisplayMessages((prev) => {
          const newMessages = [...prev];
          const lastYouMessageIndex = newMessages.findIndex((msg) =>
            msg.startsWith("You: ")
          );
          if (lastYouMessageIndex !== -1) {
            newMessages[lastYouMessageIndex] =
              "You: (Please speak clearly and provide an answer.)";
          } else {
            newMessages.push(
              "You: (Please speak clearly and provide an answer.)"
            );
          }
          return newMessages;
        });
        setIsSpeechLoading(false);
        setIsProcessingInput(false);
        setTimeout(() => {
          if (handleUserTurnRef.current && callStatus === CallStatus.ACTIVE) {
            handleUserTurnRef.current();
          }
        }, 1500);
        return;
      }

      const newMessage: ChatMessage = {
        role: "user",
        parts: [{ text: promptText }],
      };
      const updatedHistory = [...geminiChatHistory, newMessage];
      setGeminiChatHistory(updatedHistory);

      console.log("DEBUG: sendPromptToGemini received:", promptText);

      setDisplayMessages((prev) => {
        const newMessages = [...prev];
        const lastYouMessageIndex = newMessages.findIndex((msg) =>
          msg.startsWith("You: ")
        );
        if (lastYouMessageIndex !== -1) {
          newMessages[lastYouMessageIndex] = `You: ${promptText}`;
        } else {
          newMessages.push(`You: ${promptText}`);
        }
        return newMessages;
      });

      // try {
      //   const res = await fetch("/api/gemini/interviewerResponse", {
      //     method: "POST",
      //     headers: { "Content-Type": "application/json" },
      //     body: JSON.stringify({ prompt: promptText, history: updatedHistory }),
      //   });

      //   if (!res.ok) {
      //     throw new Error(`Gemini API failed: ${await res.text()}`);
      //   }

      //   const data = await res.json();
      //   const aiResponse = data.response?.trim();

      //   if (!aiResponse) {
      //     throw new Error("No response from Gemini API.");
      //   }

      //   const newModelMessage: ChatMessage = {
      //     role: "model",
      //     parts: [{ text: aiResponse }],
      //   };
      //   setGeminiChatHistory((prev) => [...prev, newModelMessage]);

      //   setIsSpeechLoading(false);
      //   setIsProcessingInput(false);
      //   if (handleAgentTurnRef.current) {
      //     handleAgentTurnRef.current(aiResponse);
      //   }
      // } catch (error) {
      //   console.error("Error sending to Gemini:", error);
      //   setDisplayMessages((prev) => [
      //     ...prev,
      //     "Error: Failed to get AI response. Please check your network.",
      //   ]);
      //   setIsProcessingInput(false);
      //   setIsSpeechLoading(false);
      //   setTimeout(() => {
      //     if (handleUserTurnRef.current && callStatus === CallStatus.ACTIVE) {
      //       handleUserTurnRef.current();
      //     }
      //   }, 1500);
      // }

      try {
        let openAIFormattedHistory = geminiChatHistory.map((msg) => ({
          role: msg.role === "model" ? "assistant" : "user",
          content: msg.parts[0].text,
        }));

        const companyInstruction = companyName
          ? `The candidate is targeting ${companyName}. 
          Incorporate questions relevant to ${companyName}, 
          and behave like an interviewer or HR from ${companyName}.`
          : "";

        const systemMsg = {
          role: "system" as const,
          content: `
    ${
      interview?.data?.prompt ??
      `
      You are an AI interviewer for EloquAI.
      - Ask exactly one short question per turn.
      - Start with a technical question from the candidate's stack.
      - One sentence, plain text.
      - Stay on-topic. No chit-chat.
      - Conclude briefly when time is up.
    `
    }

    ${companyInstruction}
  `,
        };

        const messages = [
          systemMsg,
          ...openAIFormattedHistory,
          { role: "user" as const, content: promptText },
        ];

        const res = await fetch("/api/openai/text", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages }),
        });

        if (!res.ok) {
          throw new Error(`OpenAI API failed: ${await res.text()}`);
        }

        const data = await res.json();
        const aiResponse = data.response?.trim();

        if (!aiResponse) {
          throw new Error("No response from OpenAI.");
        }

        const newModelMessage: ChatMessage = {
          role: "model",
          parts: [{ text: aiResponse }],
        };

        setGeminiChatHistory((prev) => [...prev, newModelMessage]);

        setIsSpeechLoading(false);
        setIsProcessingInput(false);
        if (handleAgentTurnRef.current) {
          handleAgentTurnRef.current(aiResponse);
        }
      } catch (error) {
        console.error("Error sending to OpenAI:", error);
        setDisplayMessages((prev) => [
          ...prev,
          "Error: Failed to get AI response. Please check your network.",
        ]);
        setIsProcessingInput(false);
        setIsSpeechLoading(false);
        setTimeout(() => {
          if (handleUserTurnRef.current && callStatus === CallStatus.ACTIVE) {
            handleUserTurnRef.current();
          }
        }, 1500);
      }
    },
    [geminiChatHistory, callStatus]
  );

  const handleUserTurn = useCallback(() => {
    if (
      callStatus !== CallStatus.ACTIVE ||
      isAgentSpeaking ||
      isProcessingInput ||
      audioPlayingRef.current
    ) {
      console.log(
        "Cannot start user turn. Status:",
        CallStatus[callStatus],
        "Agent Speaking:",
        isAgentSpeaking,
        "Processing:",
        isProcessingInput,
        "Audio Playing:",
        audioPlayingRef.current
      );
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.error("Speech Recognition not supported in this browser.");
      setDisplayMessages((prev) => [
        ...prev,
        "Error: Speech Recognition not supported. Please use a compatible browser (e.g., Chrome).",
      ]);
      setIsUserSpeaking(false);
      setIsProcessingInput(false);
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.continuous = deviceType === "desktop";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    setCurrentTranscript("");
    currentTranscriptRef.current = "";

    setDisplayMessages((prev) => {
      const newMessages = [...prev];
      const lastYouMessageIndex = newMessages.findIndex((msg) =>
        msg.startsWith("You: ")
      );
      if (lastYouMessageIndex !== -1) {
        newMessages[lastYouMessageIndex] = "You: (Listening...)";
      } else {
        newMessages.push("You: (Listening...)");
      }
      return newMessages;
    });

    let lastSpeechTime = Date.now();

    recognition.onstart = () => {
      console.log("🎤 Speech recognition started.");
      setIsUserSpeaking(true);
      setIsProcessingInput(true);
    };

    recognition.onresult = (event: any) => {
      let currentSessionTranscript = "";
      for (let i = 0; i < event.results.length; ++i) {
        currentSessionTranscript += event.results[i][0].transcript;
      }

      currentTranscriptRef.current = currentSessionTranscript;
      setCurrentTranscript(currentSessionTranscript);

      setDisplayMessages((prev) => {
        const newMessages = [...prev];
        const lastYouMessageIndex = newMessages.findIndex((msg) =>
          msg.startsWith("You: ")
        );
        if (lastYouMessageIndex !== -1) {
          newMessages[lastYouMessageIndex] = `You: ${currentSessionTranscript}`;
        } else {
          newMessages.push(`You: ${currentSessionTranscript}`);
        }
        return newMessages;
      });

      lastSpeechTime = Date.now(); // Update last speech time on new input

      // Clear any existing silence timeout
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }

      // Set a new timeout to stop recognition after 5 seconds of silence
      silenceTimeoutRef.current = setTimeout(() => {
        if (recognitionRef.current) {
          console.log(
            "5 seconds of silence detected, stopping speech recognition."
          );
          recognitionRef.current.stop();
        }
      }, 5000);
    };

    recognition.onerror = (event: any) => {
      console.error("🎤 Speech Recognition Error:", event.error);
      setIsUserSpeaking(false);
      setIsProcessingInput(false);
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }

      let errorMessage = "Microphone error. Please try again.";
      let shouldRestartListening = false;

      switch (event.error) {
        case "not-allowed":
        case "permission-denied":
          errorMessage =
            "Microphone access denied. Please allow microphone permissions in your browser settings.";
          break;
        case "no-speech":
          errorMessage = "No speech detected. Please speak clearly.";
          shouldRestartListening = true;
          break;
        case "audio-capture":
          errorMessage =
            "Could not access microphone. Ensure it’s connected and not in use.";
          break;
        case "network":
          errorMessage =
            "Network error during speech recognition. Please check your connection.";
          break;
        case "aborted":
          console.log("Speech recognition aborted.");
          return;
        default:
          errorMessage = `Speech error: ${event.error}. Please try again.`;
      }

      setDisplayMessages((prev) => [...prev, `Error: ${errorMessage}`]);

      if (shouldRestartListening && callStatus === CallStatus.ACTIVE) {
        setTimeout(() => {
          if (handleUserTurnRef.current) {
            handleUserTurnRef.current();
          }
        }, 1500);
      } else {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
          recognitionRef.current = null;
        }
        stopMicStream();
      }
    };

    recognition.onend = () => {
      console.log(
        "🎤 Speech recognition ended. Final transcript:",
        currentTranscriptRef.current
      );
      setIsUserSpeaking(false);
      setIsProcessingInput(false);
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }

      const finalTranscriptToSend = currentTranscriptRef.current.trim();
      console.log(
        "DEBUG: Sending to Gemini:",
        finalTranscriptToSend === "" ? "(Empty string)" : finalTranscriptToSend
      );

      if (finalTranscriptToSend === "") {
        console.log("Empty transcript, prompting user to speak again.");
        setDisplayMessages((prev) => {
          const newMessages = [...prev];
          const lastYouMessageIndex = newMessages.findIndex((msg) =>
            msg.startsWith("You: ")
          );
          if (lastYouMessageIndex !== -1) {
            newMessages[lastYouMessageIndex] =
              "You: (Please speak clearly and provide an answer.)";
          } else {
            newMessages.push(
              "You: (Please speak clearly and provide an answer.)"
            );
          }
          return newMessages;
        });
        setTimeout(() => {
          if (handleUserTurnRef.current && callStatus === CallStatus.ACTIVE) {
            handleUserTurnRef.current();
          }
        }, 1500);
      } else {
        sendPromptToGemini(finalTranscriptToSend);
      }

      setCurrentTranscript("");
      currentTranscriptRef.current = "";
    };

    try {
      recognition.start();
    } catch (e) {
      console.error("Error starting speech recognition:", e);
      setDisplayMessages((prev) => [
        ...prev,
        "Error: Failed to start microphone. Check permissions and try again.",
      ]);
      setIsUserSpeaking(false);
      setIsProcessingInput(false);
    }
  }, [callStatus, isAgentSpeaking, isProcessingInput]);

  useEffect(() => {
    handleUserTurnRef.current = handleUserTurn;
  }, [handleUserTurn]);

  useEffect(() => {
    console.log(
      `Initial setup useEffect triggered. CallStatus: ${CallStatus[callStatus]}, isInitialSetupCompleteRef: ${isInitialSetupCompleteRef.current}`
    );
    if (!interview || !userId) {
      if (!interview)
        console.warn(
          "Interview data is not yet loaded for initial setup effect."
        );
      if (!userId)
        console.warn("User ID is not available for initial setup effect.");
      return;
    }

    if (
      callStatus === CallStatus.ACTIVE &&
      !isInitialSetupCompleteRef.current
    ) {
      isInitialSetupCompleteRef.current = true;
      console.log("CallStatus ACTIVE → initializing first AI question...");
      setIsSpeechLoading(true);

      const coreInterviewInstructions =
        interview.data?.prompt || (interview as any).prompt;
      systemPromptRef.current = coreInterviewInstructions; // Set the ref value
      console.log("Core interview instructions:", coreInterviewInstructions);
      if (!coreInterviewInstructions) {
        console.error("❌ Missing interview prompt");
        setCallStatus(CallStatus.FINISHED);
        return;
      }

      (async () => {
        const first = await fetch("/api/openai/text", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [
              { role: "system", content: systemPromptRef.current! },
              { role: "user", content: "Begin the interview now." },
            ],
          }),
        });

        const { response: firstQuestion } = await first.json();
        console.log("🎤 First AI Question:", firstQuestion);

        // Add AI's first message to chat history
        setGeminiChatHistory([
          { role: "model", parts: [{ text: firstQuestion }] },
        ]);

        // Trigger TTS for the first question
        if (handleAgentTurnRef.current) {
          handleAgentTurnRef.current(firstQuestion);
        }

        setIsSpeechLoading(false);
      })();
    }

    if (callStatus === CallStatus.FINISHED) {
      console.log("CallStatus FINISHED, running cleanup.");
      stopInterview();
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }
      stopMicStream();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [
    callStatus,
    interview,
    userId,
    user?.username,
    sendPromptToGemini,
    stopInterview,
  ]);

  const handleRemainingInterviews = useCallback(() => {
    try {
      if (!subscription) return;

      if (subscription.remainingInterviews! < 1 && remainingFlexiCredits! < 1) {
        console.log("No remaining interviews left.");
        return;
      }

      let updatedRemainingInterviews = subscription.remainingInterviews!;
      let updatedRemainingFlexiCredits = remainingFlexiCredits!;

      if (subscription.remainingInterviews! > 0) {
        updatedRemainingInterviews = subscription.remainingInterviews! - 1;
      } else {
        updatedRemainingFlexiCredits = remainingFlexiCredits! - 1;
      }

      console.log("Remaining Interviews: ", subscription.remainingInterviews);

      if (!user?.id) {
        console.log("User is not available.");
        return;
      }
      const response = fetch(
        "/api/subscription/individual/updateSubscription/remainingInterviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": user.id,
          },
          body: JSON.stringify({
            ...subscription,
            remainingInterviews: updatedRemainingInterviews,
            remainingFlexiCredits: updatedRemainingFlexiCredits,
          }),
        }
      );
    } catch (error) {
      console.log("Error setting remaining personalized interviews:", error);
    }
  }, [subscription, user?.id]);

  const enterFullScreen = () => {
    if (!interviewContainerRef.current) return;
    if (!document.fullscreenElement) {
      interviewContainerRef.current.requestFullscreen();
    }
  };

  const handleStartInterview = async () => {
    if (isFeedbackGenerating) {
      console.warn('Feedback generation in progress - cannot start interview');
      return;
    }
    console.log(isSubsciptionLoading, subscription?.remainingInterviews);
    if (loading) return;
    if (subscription?.remainingInterviews! < 1 && remainingFlexiCredits! < 1) {
      console.log("Limit Over");
      exitFullScreen();
      setShowLimitNotifier(true);
      return;
    }
    console.log("handleStartInterview clicked. Setting status to CONNECTING.");
    enterFullScreen();
    setIsSpeechLoading(true);
    setCallStatus(CallStatus.CONNECTING);
    handleRemainingInterviews();

    feedbackGeneratedRef.current = false;
    setIsInterviewEnd(false);

    try {
      await startMicStream();

      const preferredDuration =
        parseInt(
          (
            interview?.data?.duration ||
            interview?.duration ||
            "5 minutes"
          ).split(" ")[0],
          10
        ) || 5;

      const maxAllowedDuration =
        subscription?.features.maxDuration ?? preferredDuration;
      const finalDuration = Math.min(preferredDuration, maxAllowedDuration);

      setTimeLeft(finalDuration * 60);
      setTimerStarted(true);

      setCallStatus(CallStatus.ACTIVE);
      setIsSpeechLoading(false);
    } catch (error) {
      console.error("Failed to get microphone permission:", error);
      setCallStatus(CallStatus.INACTIVE);
      setIsSpeechLoading(false);
      setDisplayMessages((prev) => [
        ...prev,
        "Error: Microphone access denied. Please allow permissions and try again.",
      ]);
    }
  };

  const handleEndCallClick = useCallback(() => {
    exitFullScreen();
    setShowEndCallConfirm(true);
  }, []);

  const cancelEndCall = useCallback(() => {
    setShowEndCallConfirm(false);
  }, []);

  const exitFullScreen = () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen();
    }
  };

  const handleEndInterview = () => {
    console.log("handleEndInterview clicked. Setting status to FINISHED.");
    exitFullScreen();
    stopAllAudio();
    setCallStatus(CallStatus.FINISHED);
  };

  const confirmEndCall = useCallback(() => {
    setShowEndCallConfirm(false);
    handleEndInterview();
  }, [handleEndInterview]);

  const displayedMessage = (() => {
    if (isUserSpeaking && currentTranscriptRef.current) {
      return `You: ${currentTranscriptRef.current}...`;
    }
    if (isAgentSpeaking) {
      const lastAiMessage = displayMessages.findLast((msg) =>
        msg.startsWith("AI: ")
      );
      return lastAiMessage || "AI: (Speaking...)";
    }
    if (isSpeechLoading || isProcessingInput) {
      return callStatus === CallStatus.CONNECTING
        ? "Connecting..."
        : "AI: (Preparing response...)";
    }
    return (
      displayMessages[displayMessages.length - 1] ||
      "Waiting for interview to start..."
    );
  })();

  if (loading) return <DotLoader text="Loading Interview..." />;
  if (error)
    return (
      <p className="text-red-500">
        Error loading interview: {error || "Unknown error"}
      </p>
    );
  if (!interview)
    return <p className="text-gray-500">No interview details found.</p>;

  return (
    <div
      ref={interviewContainerRef}
      className={cn(
        // --- NORMAL MODE STYLES ---
        "w-full bg-themebackground bg-opacity-70 rounded-3xl shadow-2xl p-6 sm:p-10 border border-gray-700/50 flex flex-col gap-3 items-center transition-all duration-300",

        // --- FULL-SCREEN MODE STYLES ---
        {
          "fixed inset-0 z-50 rounded-none border-none overflow-hidden bg-gray-100 dark:bg-gray-900 flex flex-col":
            isFullScreen,
        }
      )}
    >
      {/* ====================================================================== */}
      {/* =================== FULL-SCREEN UI (DYNAMIC GRID) ==================== */}
      {/* ====================================================================== */}
      {isFullScreen && (
        <>
          {/* --- TOP BAR --- */}
          <header className="w-full p-4 flex justify-between items-center text-black dark:text-white bg-gray-200 dark:bg-black/20 flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              <p className="text-lg font-semibold">Interview Room</p>
            </div>
            {callStatus === CallStatus.ACTIVE && (
              <div className="px-4 py-2 rounded-full text-white dark:text-black bg-gray-700 text-md">
                Time Left:{" "}
                <span className="font-semibold text-white dark:text-black">
                  {timeLeft}s
                </span>
              </div>
            )}
            <div className="w-24 text-right"> {/* Spacer */} </div>
          </header>

          {/* --- MAIN CONTENT (AVATARS) --- */}
          <main className="w-full h-full flex-1 flex flex-col md:flex-row gap-4 p-4 min-h-0">
            <div className="flex-1 h-1/2 md:h-full rounded-lg overflow-hidden dark:bg-black/20 flex items-center justify-center">
              <Agent isSpeaking={isAgentSpeaking} />
            </div>
            <div className="flex-1 h-1/2 md:h-full rounded-lg overflow-hidden dark:bg-black/20 flex items-center justify-center">
              <UserAvatar isSpeaking={isUserSpeaking} />
            </div>
          </main>

          {/* --- BOTTOM BAR (CAPTIONS & CONTROLS) --- */}
          <footer className="w-full p-4 flex flex-col items-center gap-4 dark:bg-black/20 flex-shrink-0">
            {/* Captions/Transcript Box */}
            {showCaptions && callStatus !== CallStatus.FINISHED && (
              <div
                className={cn(
                  "text-lg sm:text-xl font-medium text-gray-900 dark:text-gray-100 animate-fadeIn text-center",
                  "w-full md:w-4/5 bg-gray-800 bg-opacity-60 rounded-xl p-4 sm:p-6 shadow-inner-lg min-h-[80px] flex items-center justify-center border border-gray-700/40",
                  "max-h-40 sm:max-h-56 overflow-y-auto break-words"
                )}
              >
                {displayedMessage}
              </div>
            )}

            {/* Control Buttons */}
            <div className="flex items-center justify-center gap-4">
              <div className="relative group">
                <button
                  onClick={() => setShowCaptions(!showCaptions)}
                  className="p-3 rounded-full bg-gray-700 hover:bg-gray-600 text-white transition-colors"
                >
                  {/* CC Icon for Captions */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 7V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                    <path d="M10 15H7.5a1.5 1.5 0 0 1-1.5-1.5v-4A1.5 1.5 0 0 1 7.5 8H10" />
                    <path d="M17 15h-2.5a1.5 1.5 0 0 1-1.5-1.5v-4A1.5 1.5 0 0 1 14.5 8H17" />
                  </svg>
                </button>
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded-md px-2 py-1 whitespace-nowrap">
                  {showCaptions ? "Hide Captions" : "Show Captions"}
                </span>
              </div>

              {callStatus === CallStatus.ACTIVE && isUserSpeaking && (
                <div className="relative group">
                  <motion.button
                    onClick={() => {
                      if (recognitionRef.current) {
                        recognitionRef.current.stop();
                      }
                    }}
                    className="p-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                  >
                    {/* Done Speaking Icon */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" x2="12" y1="19" y2="22" />
                    </svg>
                  </motion.button>
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded-md px-2 py-1 whitespace-nowrap">
                    Done Speaking
                  </span>
                </div>
              )}

              {/* --- CONDITIONAL START/END BUTTON --- */}
              {callStatus === CallStatus.INACTIVE ||
              callStatus === CallStatus.FINISHED ? (
                <div className="relative group">
                  <button
                    onClick={handleStartInterview}
                    disabled={isFeedbackGenerating}
                    className={`px-6 py-3 rounded-full bg-green-600 hover:bg-green-500 text-white font-semibold transition-colors flex items-center gap-2 ${isFeedbackGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    Start
                  </button>
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded-md px-2 py-1 whitespace-nowrap">
                    Start Interview
                  </span>
                </div>
              ) : (
                <div className="relative group">
                  <button
                    onClick={handleEndCallClick}
                    className="px-6 py-3 rounded-full bg-red-600 hover:bg-red-500 text-white font-semibold transition-colors"
                  >
                    End Call
                  </button>
                  <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded-md px-2 py-1 whitespace-nowrap">
                    End Interview
                  </span>
                </div>
              )}

              <div className="relative group">
                <button
                  onClick={toggleFullScreen}
                  className="p-3 rounded-full bg-gray-700 hover:bg-gray-600 text-white transition-colors"
                >
                  {/* Exit Full Screen Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                  </svg>
                </button>
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded-md px-2 py-1 whitespace-nowrap">
                  Exit Full Screen
                </span>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* ====================================================================== */}
      {/* ======================= NORMAL UI (YOUR ORIGINAL) ====================== */}
      {/* ====================================================================== */}
      {!isFullScreen && (
        <>
          <div className="w-full flex justify-center items-center relative mb-6">
            <h1 className="text-xl sm:text-4xl theme-text text-center">
              Interview Room
            </h1>
            <div className="absolute top-0 right-0 group">
              <button
                onClick={toggleFullScreen}
                className="p-2 theme-text rounded-full hover:bg-gray-500/20 transition-colors"
              >
                {/* Enter Full Screen Icon */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                </svg>
              </button>
              <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block whitespace-nowrap">
                <span className="bg-gray-800 text-white text-xs rounded-md px-3 py-1.5 pointer-events-none">
                  Enter Full Screen
                </span>
              </div>
            </div>
          </div>

          {callStatus === CallStatus.ACTIVE && (
            <div className="flex flex-col mt-6 space-y-2 items-center">
              <div className="px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
                <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">
                  ⏳ Interview In Progress
                </p>
              </div>
              <p className="text-center text-base text-black dark:text-white">
                Time Left:{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-300">
                  {timeLeft}
                </span>{" "}
                seconds
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 justify-items-start w-full my-5">
            <h1 className="theme-text font-semibold text-2xl capitalize">
              {interview?.data.role}
            </h1>
            <TechIcons techStack={interview?.data.techstack} />
          </div>

          <div className="flex flex-col sm:flex-row gap-6 w-full justify-center items-stretch mb-3">
            <Agent isSpeaking={isAgentSpeaking} />
            <UserAvatar isSpeaking={isUserSpeaking} />
          </div>

          {callStatus === CallStatus.FINISHED && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="w-full md:w-4/5 bg-gradient-to-r from-[#0f172a] to-[#1e293b] border border-slate-700 shadow-xl rounded-2xl p-6 sm:p-8 text-center flex flex-col items-center justify-center space-y-2"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-wide">
                {isTimeOut ? "⏰ Time's Up!" : "✅ Interview Ended"}
              </h2>
              <p className="text-sm sm:text-base text-gray-400">
                {isTimeOut
                  ? "The interview duration has completed. Redirecting to feedback..."
                  : "You've successfully ended the interview. Preparing your feedback..."}
              </p>
              <div className="w-12 h-12 mt-4 animate-spin rounded-full border-4 border-blue-400 border-t-transparent" />
            </motion.div>
          )}

          {(displayMessages.length > 0 ||
            (isUserSpeaking && currentTranscriptRef.current)) &&
            callStatus !== CallStatus.FINISHED && (
              <div
                className={cn(
                  "text-lg sm:text-xl font-medium text-gray-900 dark:text-gray-100 animate-fadeIn text-center",
                  "w-full md:w-4/5 bg-gray-800 bg-opacity-60 rounded-xl p-4 sm:p-6 shadow-inner-lg min-h-[80px] flex items-center justify-center border border-gray-700/40",
                  "max-h-40 sm:max-h-56 overflow-y-auto break-words"
                )}
              >
                {displayedMessage}
              </div>
            )}

          <div className="w-full flex justify-center items-center mt-3">
            {callStatus === CallStatus.INACTIVE ||
            callStatus === CallStatus.FINISHED ? (
              <motion.button
                onClick={handleStartInterview}
                disabled={isFeedbackGenerating}
                className={`px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-bold text-md rounded-full shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-70 ${isFeedbackGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3 }}
              >
                <span className="flex items-center">
                  <svg
                    className="w-6 h-6 mr-2"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" />
                  </svg>
                  Start Interview
                </span>
              </motion.button>
            ) : (
              <div className="flex flex-col gap-3 items-center">
                {(isSpeechLoading || isProcessingInput) && (
                  <DotLoader
                    text={
                      callStatus === CallStatus.CONNECTING
                        ? "Connecting..."
                        : isSpeechLoading
                        ? "AI is preparing..."
                        : "Processing..."
                    }
                  />
                )}
                {callStatus === CallStatus.ACTIVE && isUserSpeaking && (
                  <motion.button
                    onClick={() => {
                      if (recognitionRef.current) {
                        recognitionRef.current.stop();
                        if (silenceTimeoutRef.current) {
                          clearTimeout(silenceTimeoutRef.current);
                        }
                      }
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium text-sm rounded-full shadow-md transition-all duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-1"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <span className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                      </svg>
                      Done Speaking
                    </span>
                  </motion.button>
                )}
                {callStatus === CallStatus.ACTIVE && (
                  <motion.button
                    onClick={handleEndCallClick}
                    className="px-5 py-3 bg-gradient-to-r from-[var(--button-danger-start)] to-[var(--button-danger-end)] hover:from-red-700 hover:to-pink-800 text-white font-bold text-md rounded-full shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-red-500 focus:ring-opacity-70"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="flex items-center">
                      <svg
                        className="w-6 h-6 mr-2"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3.59 12.59L12 11l-3.59 3.59L8 14.18 11.59 10.59 8 7l.71-.71L12 9.18l3.59-3.59.71.71L12.41 11l3.59 3.59-.71.71z" />
                      </svg>
                      End Interview
                    </span>
                  </motion.button>
                )}
              </div>
            )}
          </div>

          <LimitReachedNotifier
            show={showLimitNotifier}
            onToastShown={() => setShowLimitNotifier(false)}
          />
          <Modal
            ref={targetRef}
            isOpen={showEndCallConfirm}
            onOpenChange={setShowEndCallConfirm}
          >
            <ModalContent>
              {(onClose: any) => (
                <>
                  <ModalHeader {...moveProps} className="flex flex-col gap-1">
                    End Interview?
                  </ModalHeader>
                  <ModalBody>
                    Are you sure you want to end the interview?
                  </ModalBody>
                  <ModalFooter>
                    <Button
                      color="danger"
                      variant="light"
                      onPress={cancelEndCall}
                    >
                      Cancel
                    </Button>
                    <Button color="primary" onPress={confirmEndCall}>
                      Yes, End Interview
                    </Button>
                  </ModalFooter>
                </>
              )}
            </ModalContent>
          </Modal>
        </>
      )}
    </div>
  );
};

export default AgentInterview;