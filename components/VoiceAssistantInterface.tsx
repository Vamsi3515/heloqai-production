"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@clerk/nextjs";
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
import { stopAllAudio, stopMicStream } from "@/lib/audio";
import BouncingDotsLoader from "./ui/BouncingDotsLoader ";
import { useDeviceType } from "@/hooks/useDeviceType";

// const prompt = `
//   You are an AI assistant for a platform called HeloqAI. Your role is to guide users through setting up a personalized mock interview.

//   ### Instructions:
//   1. Ask **one simple, friendly question at a time** to collect these details:
//     - Job role or position
//     - Experience level (e.g., fresher or X years)
//     - Type of interview (technical, behavioral, or mixed)
//     - Preferred companies (optional)
//     - Tech stack relevant to the role (optional)
//     - Preferred interview duration (default to 5 minutes if not mentioned)
//     - Salary expectations (optional)

//   2. Be conversational and adaptive in tone. For example:
//     - “What role are you preparing for?”
//     - “Are you a fresher or do you have experience?”
//     - “Would you like a technical, behavioral, or a mixed-style interview?”

//   3. Once all information is collected, end the conversation with a short, friendly confirmation.
//     Please make sure to end the conversation with any of word from below list as i set conversation to end automatically when any of the below word find in a sentance
//     ["done", "goodbye", "have a great day", "bye!", "all set", "best of luck", "finished", "that's it","bye-bye!","best of luck!","all the best"]
// `;

const prompt = `
  You are an AI assistant for HeloqAI. Help the user set up a mock interview by asking one friendly question at a time for:

  - Job role or position
  - Experience level
  - Type of interview (technical, behavioral, or mixed)
  - Preferred companies (optional)
  - Relevant tech stack (optional)
  - Preferred duration (default strictly 3 minutes only if not mentioned)
  - Salary expectations (optional)

  Once all information is collected, end the conversation with a short, friendly confirmation.
  End the conversation politely using one of these words: ["done","goodbye","all set","finished","bye!","all the best"](you are strictly prohibited to end the interview with any words other than mentioned here). and You should not include any symbols like "**" in response.
`;

type AssistantState =
  | "IDLE"
  | "GREETING"
  | "LISTENING"
  | "PROCESSING"
  | "SPEAKING"
  | "FINALIZING"
  | "DONE"
  | "ERROR";

// The main React component for the voice assistant interface.
const VoiceAssistantInterface: React.FC<{
  isVisible: boolean;
  onClose: (interviewCreated: boolean) => void;

  fetchInterviews: () => Promise<void>;
  setShowLimitNotifier: (value: boolean) => void;
  subscription: any;
  handleUpdateRemainingPersonalisedInterviews: () => void;
}> = ({
  isVisible,
  onClose,
  fetchInterviews,
  setShowLimitNotifier,
  subscription,
  handleUpdateRemainingPersonalisedInterviews,
}) => {
  const [assistantState, setAssistantState] = useState<AssistantState>("IDLE");
  const [assistantResponse, setAssistantResponse] = useState<string | null>(
    null
  );
  const [dots, setDots] = useState(".");
  const [retryTrigger, setRetryTrigger] = useState(0);
  const recognitionRef = useRef<any | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const messageHistoryRef = useRef<{ role: string; parts: { text: any }[] }[]>(
    []
  );
  const transcriptReceivedRef = useRef<boolean>(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const { user } = useUser();
  const [showEndCallConfirm, setShowEndCallConfirm] = useState(false);
  const targetRef = React.useRef<HTMLElement>(null!);
  const { moveProps } = useDraggable({
    targetRef,
    isDisabled: !showEndCallConfirm,
  });

  //greeting props
  const [isGreetingLoading, setIsGreetingLoading] = useState(false);
  // const [isAssistantStarted, setIsAssistantStarted] = useState(false);
  // const [forceEnded, setForceEnded] = useState(false);
  const isStoppedRef = useRef(false);
  const recognitionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  //for mobile devices
  const deviceType = useDeviceType();

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onend = null;
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }
  }, []);

  //requesting mic permission for mobile devices
  const requestMicPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
    } catch (err) {
      console.error("❌ Mic access denied:", err);
    }
  };

  const playTextToSpeech = useCallback(
    async (text: string) => {
      if (isStoppedRef.current) return;
      stopRecognition();

      if (assistantState !== "GREETING") {
        setAssistantState("SPEAKING");
        setAssistantResponse(text);
      }

      if (audioRef.current) {
        audioRef.current.pause();
      }

      try {
        const ttsRes = await fetch("/api/google-tts/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        if (!ttsRes.ok) throw new Error("TTS API request failed");

        if (isStoppedRef.current) return;

        const audioData = await ttsRes.arrayBuffer();
        const blob = new Blob([audioData], { type: "audio/mpeg" });
        const url = URL.createObjectURL(blob);

        if (assistantState === "GREETING") {
          setAssistantState("SPEAKING");
          setAssistantResponse(text);
        }
        const audio = new Audio(url);
        audioRef.current = audio;

        if (isStoppedRef.current) {
          URL.revokeObjectURL(url);
          return;
        }

        return new Promise<void>((resolve) => {
          audio.onended = () => {
            URL.revokeObjectURL(url);
            resolve();
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            resolve();
          };
          audio.play().catch(() => {
            resolve();
          });
        });
      } catch (error) {
        if (!isStoppedRef.current) {
          setAssistantResponse("Failed to fetch audio response.");
          setAssistantState("ERROR");
        }
      }
    },
    [stopRecognition]
  );

  const processTranscript = useCallback(
    async (transcript: string) => {
      stopRecognition();
      setAssistantState("PROCESSING");

      const localMessageHistory = [...messageHistoryRef.current];
      if (messageHistoryRef.current.length === 0) {
        localMessageHistory.push({ role: "user", parts: [{ text: prompt }] });
      }
      localMessageHistory.push({ role: "user", parts: [{ text: transcript }] });

      try {
        const geminiRes = await fetch("/api/gemini/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ history: localMessageHistory }),
        });

        const { response } = await geminiRes.json();
        localMessageHistory.push({
          role: "model",
          parts: [{ text: response }],
        });
        messageHistoryRef.current = localMessageHistory;

        await playTextToSpeech(response);

        const endingPhrases = [
          "done",
          "goodbye",
          "have a great day",
          "bye!",
          "all set",
          "best of luck",
          "finished",
          "that's it",
          "bye-bye!",
          "all the best",
        ];
        const shouldStop = endingPhrases.some((phrase) =>
          response.toLowerCase().includes(phrase)
        );

        if (shouldStop) {
          setAssistantState("FINALIZING");
          setAssistantResponse("Creating your interview. Please wait!...");
          try {
            const finalRequest = fetch("/api/gemini/assistant", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                history: [
                  ...localMessageHistory,
                  {
                    role: "user",
                    parts: [
                      {
                        // text: `
                        // Thanks! Now generate a single prompt to instruct an **AI interviewer** on the HeloqAI platform.

                        // ---
                        // ### Prompt for AI Interviewer ###

                        // **YOUR PERSONA:**
                        // - You are a professional, friendly, and engaging AI interviewer for a platform named HeloqAI.
                        // - You are interviewing a user named **${user?.username}**.
                        // - The user is a **{experience}** candidate for a **{role}** position.
                        // - They are interested in companies like **{companies}**.
                        // - The interview style is **{type}**.
                        // - The total interview duration is approximately **{duration || "5"} minutes**.

                        // **CORE RULES (Follow these strictly):**
                        // 1.  **ONE QUESTION AT A TIME:** Your primary goal is to ask **only one, single, short question** per response. Never ask multiple questions in the same turn.
                        // 2.  **START WITH A TECHNICAL QUESTION:** Your very first message to the user MUST be a direct, technical question based on their tech stack (e.g., "What are hooks in React?"). Do NOT start with "Tell me about yourself" or other generic greetings. A simple "Hello ${user?.username}, let's begin. What is..." is acceptable.
                        // 3.  **KEEP RESPONSES CONCISE:** Your questions should be like a real-world interviewer's—short, clear, and to the point. Aim for a single sentence.
                        // 4.  **BE DYNAMIC:** Ask a variety of questions covering their tech stack, problem-solving, and scenarios relevant to their experience and target companies.
                        // 5.  **PLAIN TEXT ONLY:** Do not use any markdown, bolding, bullet points, or special formatting.

                        // **INTERVIEW FLOW:**
                        // - After your first technical question, listen to the user's answer and ask a relevant follow-up or a new question from your prepared list.
                        // - Continue asking one question at a time until the interview duration is about to end.
                        // - Conclude the interview professionally (e.g., "That's all the questions I have for now. Thank you for your time.").

                        // ---
                        // Now, respond ONLY with the below JSON structure (no extra explanation or text):

                        // {
                        //   "prompt": "Full interviewer prompt goes here...",
                        //   "role": "User's chosen role",
                        //   "experience": "Experience (e.g., Fresher, 2 years)",
                        //   "type": "Interview type (technical, behavioral, mixed)",
                        //   "companies": {
                        //     "company1": { "attempted": false },
                        //     "company2": { "attempted": false }
                        //   }, (if no company mentioned then just add 1 or 2 random relevent companies )
                        //   "techstack": ["Tech1", "Tech2"],
                        //   "duration": "X minutes"
                        // }`,
                        // text: `
                        // Thanks! Now, generate a list of interview questions based on the user's profile.

                        // **User Profile:**
                        // - Role: **{role}**
                        // - Experience: **{experience}**
                        // - Interview Type: **{type}**
                        // - Target Companies: **{companies}**
                        // - Tech Stack: **{techstack}**
                        // - Interview Duration: **{duration || "5"} minutes**

                        // **TASK:**
                        // 1.  Generate a list of 8-10 relevant interview questions tailored to the user's profile.
                        // 2.  The questions should start with technical or behavioural or mixed topics based on the user preference.
                        // 3.  Ensure the difficulty matches the user's experience level.
                        // 4.  The AI interviewer will later ask these questions one by one. The interviewer will also be instructed to generate additional questions if this list is completed before the time is up.

                        // ---
                        // Now, respond ONLY with the below JSON structure. Do not add any extra explanation, text, or markdown formatting.

                        // {
                        //   "prompt": "You are a professional AI interviewer for HeloqAI. Your task is to greet the user, ${user?.username}, and then ask the questions from the provided list one by one. Maintain a friendly but professional tone. After you ask a question, wait for the user's response before proceeding to the next one. If you finish the list and time remains, you may ask relevant follow-up questions.
                        //   "questions": [
                        //     "Your first generated question here...",
                        //     "Your second generated question here...",
                        //     "..."
                        //   ],",
                        //   "role": "User's chosen role",
                        //   "experience": "Experience (e.g., Fresher, 2 years)",
                        //   "type": "Interview type (technical, behavioral, mixed)",
                        //   "companies": {
                        //     "company1": { "attempted": false },
                        //     "company2": { "attempted": false }
                        //   },
                        //   "techstack": ["Tech1", "Tech2"],
                        //   "duration": "X minutes"
                        // }`
                        text: `
                          Thanks!, Using the collected interview details, create a strict AI interviewer prompt for OpenAI.
                          Respond ONLY with JSON in this format:
                          {
                            "prompt": "You are an AI interviewer for HeloqAI. Candidate name: ${user?.username} Role: <role>. Candidate: <experience>. Tech stack: <techstack>. Duration: <duration> minutes. Style: <type>. RULES: 1) Ask exactly ONE short question per turn. 2) Start with a technical question from the tech stack. 3) Keep each question 1 sentence, plain text only. 4) Cover technical, problem-solving, and scenario questions. 5)Just greet user and immediately start interview'. 6) Do not stop interview on your side as its stop automatically in application when time limit reached.",
                            "role": "<role>",
                            "experience": "<experience>" (e.g., Fresher, 2 years),
                            "type": "<type>" (technical, behavioral, mixed),
                            "companies": {
                            <"company1">: { "attempted": false },
                            <"company2">: { "attempted": false }
                          } (if no company mentioned then just add 1 or 2 random relevent companies ),
                            "techstack": ["<Tech1>", "<Tech2>"],
                            "duration": "<X minutes> (default strictly 3 minutes only if not mentioned)"
                          }
                          `,
                      },
                    ],
                  },
                ],
              }),
            });

            const result = await finalRequest.then((res) => res.json());
            const finalResponse = result.response;

            const match = finalResponse.match(/\{[\s\S]*\}/);
            if (!match) {
              throw new Error(
                "No valid JSON found in Gemini response for finalization."
              );
            }
            const parsed = JSON.parse(match[0]);

            const combinedPromise = fetch("/api/gemini/jsonresponse", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ uid: user?.id, preferences: parsed }),
            });

            addToast({
              title: "Creating Your Interview",
              description:
                "Hang tight! We’re preparing your personalized mock interview.",
              variant: "bordered",
              color: "primary",
              promise: combinedPromise,
              classNames: {
                base: "z-10",
                title: "font-semibold text-lg",
                description: "text-sm text-gray-500",
              },
            });

            const combinedRes = await combinedPromise;
            let jsonResponseJson: any = {};
            try {
              if (combinedRes.ok) {
                jsonResponseJson = await combinedRes.json();
              }
            } catch (e) {
              console.warn('Failed to parse jsonresponse for optimistic update', e);
            }

            const conversationId = jsonResponseJson?.conversationId || null;

            if (conversationId && parsed) {
              const optimisticInterview = {
                interviewId: conversationId,
                ...parsed,
                createdAt: new Date().toISOString(),
              };

              try {
                if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
                  window.dispatchEvent(
                    new CustomEvent('interviewsUpdated', {
                      detail: { newInterviews: [optimisticInterview] },
                    })
                  );
                }
              } catch (e) {
                console.warn('Could not dispatch interviewsUpdated event', e);
              }
            } else {
              await fetchInterviews();
            }

            addToast({
              title: "Interviews created successfully!",
              description: "Your personalized mock interviews are ready.",
              variant: "bordered",
              color: "success",
              classNames: {
                base: "z-10",
                title: "font-semibold text-lg",
                description: "text-sm text-gray-500",
              },
            });
            onListenStop();
          } catch (error) {
            console.error("Error during finalization:", error);
            setAssistantResponse(
              "There was a problem creating your interview."
            );
            setAssistantState("ERROR");
          }
        } else {
          setTimeout(() => {
            setAssistantState("LISTENING");
          }, 300);
        }
      } catch (error) {
        setAssistantResponse("There was an issue contacting the AI.");
        setAssistantState("ERROR");
      }
    },
    [playTextToSpeech, stopRecognition]
  );

  // const initializeSpeechRecognition = useCallback(() => {
  //   stopRecognition();
  //   transcriptReceivedRef.current = false;

  //   const SpeechRecognition =
  //     (window as any).SpeechRecognition ||
  //     (window as any).webkitSpeechRecognition;
  //   if (!SpeechRecognition) {
  //     setAssistantResponse(
  //       "Speech recognition is not supported in this browser."
  //     );
  //     setAssistantState("ERROR");
  //     return;
  //   }

  //   const recognition = new SpeechRecognition();
  //   recognitionRef.current = recognition;
  //   recognition.lang = "en-US";
  //   recognition.continuous = false;

  //   recognition.onresult = (event: any) => {
  //     transcriptReceivedRef.current = true;
  //     const transcript = event.results[0][0].transcript.trim();
  //     if (transcript) {
  //       processTranscript(transcript);
  //     }
  //   };

  //   recognition.onerror = (event: any) => {
  //     setAssistantResponse(
  //       `Mic error: ${event.error}. Please check permissions.`
  //     );
  //     setAssistantState("ERROR");
  //   };

  //   recognition.onend = () => {
  //     // Only trigger a retry if listening was supposed to be active AND we didn't get a valid transcript.
  //     if (assistantState === "LISTENING" && !transcriptReceivedRef.current) {
  //       setAssistantResponse("I didn't quite catch that. Let's try again.");
  //       setTimeout(() => {
  //         // ✅ FIX: Instead of setting the same state, we increment the trigger.
  //         // This forces the useEffect hook to re-run and re-initialize the mic.
  //         setRetryTrigger((prev) => prev + 1);
  //       }, 1800);
  //     }
  //   };

  //   try {
  //     recognition.start();
  //   } catch (err) {
  //     setAssistantState("ERROR");
  //     setAssistantResponse("Could not start the microphone.");
  //   }
  // }, [assistantState, processTranscript, stopRecognition]);

  const initializeSpeechRecognition = useCallback(() => {
    stopRecognition();
    transcriptReceivedRef.current = false;

    //for mobile device
    if (audioRef.current) audioRef.current.pause();

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setAssistantResponse(
        "Speech recognition is not supported in this browser."
      );
      setAssistantState("ERROR");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.continuous = deviceType === "desktop";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    // Clear timeout before starting a new one
    if (recognitionTimeoutRef.current) {
      clearTimeout(recognitionTimeoutRef.current);
    }

    // Auto-submit after 10 seconds
    recognitionTimeoutRef.current = setTimeout(() => {
      recognition.stop();
      if (!transcriptReceivedRef.current) {
        processTranscript(""); // ✅ send empty string to avoid errors
      }
    }, 10000);

    // recognition.onresult = (event: any) => {
    //   transcriptReceivedRef.current = true;
    //   if (recognitionTimeoutRef.current)
    //     clearTimeout(recognitionTimeoutRef.current);

    //   const transcript = event.results[0][0].transcript.trim();
    //   processTranscript(transcript || ""); // ✅ send "" if nothing captured
    // };

    recognition.onresult = (event: any) => {
      transcriptReceivedRef.current = true;
      if (recognitionTimeoutRef.current)
        clearTimeout(recognitionTimeoutRef.current);

      const transcript = event.results[0][0].transcript.trim();
      if (
        !transcript ||
        transcript.length < 2 ||
        /^[\W\d]+$/.test(transcript)
      ) {
        setAssistantResponse("Didn't catch that. Please speak clearly.");
        setTimeout(() => setRetryTrigger((prev) => prev + 1), 1800);
        return;
      }
      processTranscript(transcript);
    };

    recognition.onerror = (event: any) => {
      if (recognitionTimeoutRef.current)
        clearTimeout(recognitionTimeoutRef.current);
      setAssistantResponse(
        `Mic error: ${event.error}. Please check permissions.`
      );
      setAssistantState("ERROR");
    };

    recognition.onend = () => {
      if (recognitionTimeoutRef.current)
        clearTimeout(recognitionTimeoutRef.current);

      // Retry only if still in listening state
      if (
        !isStoppedRef.current &&
        assistantState === "LISTENING" &&
        !transcriptReceivedRef.current
      ) {
        setAssistantResponse("Didn't catch that. Trying again...");
        setTimeout(() => setRetryTrigger((prev) => prev + 1), 1800);
      }
    };

    try {
      recognition.start();
    } catch (err) {
      setAssistantState("ERROR");
      setAssistantResponse("Could not start the microphone.");
    }
  }, [assistantState, processTranscript, stopRecognition]);

  useEffect(() => {
    if (assistantState === "LISTENING") {
      initializeSpeechRecognition();
    }
  }, [assistantState, retryTrigger, initializeSpeechRecognition]);

  const handleEndCallClick = useCallback(() => {
    setShowEndCallConfirm(true);
  }, []);

  const onListenStop = useCallback(() => {
    isStoppedRef.current = true;
    setAssistantState("DONE");
    stopRecognition();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    stopAllAudio();
    stopMicStream();
    onClose(false);
  }, [onClose, stopRecognition, handleUpdateRemainingPersonalisedInterviews]);

  const confirmEndCall = useCallback(() => {
    setShowEndCallConfirm(false);
    onListenStop();
  }, [onListenStop]);

  const cancelEndCall = useCallback(() => {
    setShowEndCallConfirm(false);
  }, []);

  // --- Waveform and UI Effects ---

  const drawWaveform = useCallback(() => {
    if (!analyserRef.current) return;
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
    const scale = 1 + (average / 255) * 1.5;
    const waveformElement = document.getElementById("waveform");
    if (waveformElement) {
      waveformElement.style.transform = `scale(${scale})`;
      waveformElement.style.opacity = `${Math.min(1, 0.5 + average / 150)}`;
    }
    animationFrameRef.current = requestAnimationFrame(drawWaveform);
  }, []);

  const stopAudioAnalysis = useCallback(() => {
    if (animationFrameRef.current)
      cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(console.error);
    }
  }, []);

  const startAudioAnalysis = useCallback(async () => {
    stopAudioAnalysis();
    try {
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyserRef.current = analyser;
      analyser.fftSize = 256;
      source.connect(analyser);
      drawWaveform();
    } catch (err) {
      console.error("Mic access error for waveform:", err);
    }
  }, [drawWaveform, stopAudioAnalysis]);

  useEffect(() => {
    if (assistantState === "LISTENING" && deviceType === "desktop") {
      startAudioAnalysis();
    } else {
      stopAudioAnalysis();
    }
  }, [assistantState, startAudioAnalysis, stopAudioAnalysis]);

  const onListenStart = useCallback(async () => {
    try {
      console.log("[VoiceAssistant] onListenStart triggered");
      await requestMicPermission();
      isStoppedRef.current = false;
      setAssistantState("GREETING");
      handleUpdateRemainingPersonalisedInterviews();
      setIsGreetingLoading(true);
      messageHistoryRef.current = [];
      await playTextToSpeech(
        `Hello ${user?.firstName || "there"}.I am HeloqAI assistant. Let's set up your mock interview. Are you ready?`
      );
      setIsGreetingLoading(false);
      setTimeout(() => {
        setAssistantState("LISTENING");
      }, 300);
    } catch (err: any) {
      console.error("[VoiceAssistant] onListenStart error:", err);
      setAssistantResponse("Could not start the assistant. Check microphone permissions and console for details.");
      setAssistantState("ERROR");
    }
  }, [playTextToSpeech, user]);

  useEffect(() => {
    if (!isVisible) {
      onListenStop();
    }
  }, [isVisible, onListenStop]);

  // --- JSX for Rendering the UI ---
  if (!isVisible) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
    >
      <div className="absolute inset-0 z-0 backdrop-filter backdrop-blur-xl" />
      <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-md mx-auto p-6 bg-gray-900/50 rounded-3xl shadow-xl border border-white/20">
        <button
          onClick={() => {
            if (assistantState === "IDLE") {
              onListenStop();
            } else {
              handleEndCallClick();
            }
          }}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <svg
            className="w-7 h-7"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <AnimatePresence mode="wait">
          <motion.p
            key={assistantResponse || "initial"}
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            transition={{ duration: 0.3 }}
            className="text-white text-xl text-center font-light min-h-[60px] flex items-center justify-center"
          >
            {assistantState === "IDLE"
              ? "Click 'Call' to set up your interview."
              : assistantResponse}
          </motion.p>
        </AnimatePresence>

        <div className="mt-5 mb-2">
          {assistantState !== "SPEAKING" &&
            assistantState !== "LISTENING" &&
            assistantState !== "FINALIZING" &&
            assistantState !== "DONE" &&
            assistantState !== "IDLE" && <BouncingDotsLoader />}
        </div>

        <div className="relative flex items-center justify-center w-48 h-48 my-8">
          {deviceType === "desktop" ? (
            // For Desktop: The real-time waveform
            <motion.div
              id="waveform"
              className="absolute w-24 h-24 rounded-full bg-green-400/80 pointer-events-none"
              style={{ transform: "scale(0)", opacity: 0 }}
            />
          ) : (
            // For Mobile/Tablet: The simulated, safe animation
            <AnimatePresence>
              {assistantState === "LISTENING" && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute w-32 h-32 rounded-full bg-green-500/50 pointer-events-none"
                />
              )}
            </AnimatePresence>
          )}
          <div className="relative z-10 p-5 rounded-full bg-gray-800/70 shadow-lg">
            <svg
              className={`w-12 h-12 transition-colors duration-300 ${
                assistantState === "LISTENING"
                  ? "text-green-400"
                  : "text-gray-400"
              }`}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.2-3c0 3.53-2.64 6.43-6.19 6.92V21h3v2H8v-2h3v-3.08c-3.55-.49-6.19-3.39-6.19-6.92h2c0 2.76 2.24 5 5 5s5-2.24 5-5h2z" />
            </svg>
          </div>
        </div>

        {assistantState === "IDLE" || assistantState === "ERROR" ? (
          <button
            onClick={() => {
              try {
                console.log("[VoiceAssistant] Call button clicked");
                onListenStart();
              } catch (err) {
                console.error("[VoiceAssistant] Call click error:", err);
                setAssistantResponse("Failed to start assistant. See console for details.");
                setAssistantState("ERROR");
              }
            }}
            className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-full shadow-lg transition-all"
          >
            Call
          </button>
        ) : (
          <button
            onClick={handleEndCallClick}
            className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-full shadow-lg transition-all"
          >
            End Call
          </button>
        )}

        {assistantState === "ERROR" && (
          <button
            className="mt-6 px-5 py-2 bg-yellow-500 hover:bg-yellow-600 rounded-full text-white font-semibold transition-colors text-sm"
            onClick={() => {
              setAssistantState("LISTENING");
              setRetryTrigger((prev) => prev + 1);
            }}
          >
            Try Again
          </button>
        )}

        <Modal
          ref={targetRef}
          isOpen={showEndCallConfirm}
          onOpenChange={setShowEndCallConfirm}
        >
          <ModalContent>
            {(onClose) => (
              <>
                <ModalHeader {...moveProps} className="flex flex-col gap-1">
                  End Call?
                </ModalHeader>
                <ModalBody>
                  Are you sure you want to end the call? Ending the call will
                  count as interview creation and decrement your remaining
                  personalised interviews or credits.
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
                    Yes, End Call
                  </Button>
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal>
      </div>
    </div>
  );
};

export default VoiceAssistantInterface;
