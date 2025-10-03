import { interviewCovers, techIconMappings } from "@/constants";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import axios from "axios";
import { auth as firebaseAuth } from "@/firebase/client";
import { signInWithCustomToken } from "firebase/auth";
import { recordUserSpeech } from "./audio";
import speech from "@google-cloud/speech";
import { protos } from "@google-cloud/speech";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// const techIconBaseURL = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons";

// const checkIconExists = async (url: string) => {
//   try {
//     const response = await fetch(url, { method: "HEAD" });
//     return response.ok;
//   } catch {
//     return false;
//   }
// };

export const techIconBaseURL = "https://cdn.simpleicons.org";

export const getTechLogos = async (techArray: string[]) => {
  return techArray
    .map((tech) => {
      const key = tech.trim().toLowerCase();
      if(key.includes("excel")){
        return {
          tech,
          url: `/excel.png`,
        };
      }
      if(key.includes("java")){
        return {
          tech,
          url: `/java.png`,
        };
      }
      if(key.includes("csharp")){
        return {
          tech,
          url: `/csharp.png`,
        };
      }
      const mapped = techIconMappings[key];
      if (!mapped) return null;
      return {
        tech,
        url: `https://cdn.simpleicons.org/${mapped}`,
      };
    })
    .filter(Boolean) as { tech: string; url: string }[];
};

// const normalizeTechName = (tech: string) => {
//   const key = tech.toLowerCase().replace(/\.js$/, "").replace(/\s+/g, "");
//   return mappings[key as keyof typeof mappings] || key;
// };

export const getRandomInterviewCover = () => {
  const randomIndex = Math.floor(Math.random() * interviewCovers.length);
  return `/covers${interviewCovers[randomIndex]}`;
};

export const getCompanyCover = (company: string) => {
  return `/covers/${company}.png`;
};

export const toDate = (ts: any) => ts?._seconds ? new Date(ts._seconds * 1000) : null;

export const formatTranscript = (messageHistory: { role: string; parts: { text: any }[] }[]): string => {
  let transcript = "";
  for (let i = 0; i < messageHistory.length; i += 2) {
    const aiMessage = messageHistory[i];
    const userMessage = messageHistory[i + 1];

    if (aiMessage?.role === "model" && userMessage?.role === "user") {
      const question = aiMessage.parts?.[0]?.text?.trim() || "";
      const answer = userMessage.parts?.[0]?.text?.trim() || "";
      transcript += `Q: ${question}\nA: ${answer}\n\n`;
    }
  }
  return transcript.trim();
}

export const firebaseLogin = async () => {
  try {
    const res = await axios.get("/api/firebase/firebase-token");
    const token = res.data.token;

    await signInWithCustomToken(firebaseAuth, token);
    console.log("✅ Firebase signed in");
  } catch (error) {
    console.error("❌ Firebase login failed:", error);
  }
};

export const googleSpeechToText = async (): Promise<string> => {
  try {
    // Record user speech for 10 seconds
    const audioBlob = await recordUserSpeech(10000); // your existing recording function

    // Send to backend
    const res = await fetch("/api/google-stt", {
      method: "POST",
      body: audioBlob,
      headers: { "x-apple-device": "true" },
    });

    const data = await res.json();
    return data.transcript || "";
  } catch (err) {
    console.error("Google Speech-to-Text error:", err);
    return "";
  }
};