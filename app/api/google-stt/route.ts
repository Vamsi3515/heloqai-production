import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import { SpeechClient } from "@google-cloud/speech";
import path from "path";

// Initialize Google STT client
const client = new SpeechClient({
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS, // service account JSON
});

// Disable default body parsing for raw audio
export const config = {
  api: {
    bodyParser: false,
  },
};

// Helper: convert NextRequest to Buffer
async function getRequestBuffer(req: NextRequest) {
  const arrayBuffer = await req.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function POST(req: NextRequest) {
  try {

    // 1️⃣ Convert request body to buffer
    const audioBuffer = await getRequestBuffer(req);

    // Optional: save raw audio for debugging
    const debugFilePath = path.join(process.cwd(), "debug_audio.wav");
    fs.writeFileSync(debugFilePath, audioBuffer);

    // 2️⃣ Convert audio to base64
    const audioBytes = audioBuffer.toString("base64");

    // 3️⃣ Call Google Speech-to-Text
    const [response] = await client.recognize({
      config: {
        encoding: "LINEAR16", // WAV PCM format
        sampleRateHertz: 48000,
        languageCode: "en-US",
      },
      audio: { content: audioBytes },
    });

    // 4️⃣ Extract transcript
    const transcription = (response.results ?? [])
      .map((r) => r.alternatives?.[0]?.transcript || "")
      .join(" ");

    // 5️⃣ Return response
    return NextResponse.json({ transcript: transcription });
  } catch (err: any) {
    console.error("[Google STT] Error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
