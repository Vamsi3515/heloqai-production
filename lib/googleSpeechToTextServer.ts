import { protos, SpeechClient } from "@google-cloud/speech";
import { NextResponse } from "next/server";
import ffmpeg from "fluent-ffmpeg";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import { Readable } from "stream";

// Tell the library where to find the FFmpeg executable
ffmpeg.setFfmpegPath(ffmpegInstaller.path);

export async function POST(request: Request) {
  console.log("Received request for Google STT with server-side conversion.");

  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;

    console.log("Form data received:", formData);

    if (!audioFile) {
      return NextResponse.json(
        { error: "No audio file found" },
        { status: 400 }
      );
    }

    console.log(`Audio file received: ${audioFile.name}, size: ${audioFile.size} bytes.`);

    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
    console.log(`Received audio buffer, size: ${audioBuffer.length} bytes.`);

    // --- FFmpeg Conversion Logic ---
    // This function converts the incoming (potentially broken) audio buffer
    // into a clean, raw LINEAR16 audio buffer that Google is guaranteed to understand.
    const convertAudio = (): Promise<Buffer> => {
      return new Promise((resolve, reject) => {
        const readableStream = Readable.from(audioBuffer);
        const chunks: any[] = [];

        console.log("Starting FFmpeg conversion to LINEAR16...");

        ffmpeg(readableStream)
          // Raw PCM 16-bit little-endian (LINEAR16)
          .audioChannels(1)
          .audioFrequency(16000)
          .format("wav")
          .on("error", (err: Error) => {
            console.error("FFmpeg error:", err.message);
            reject(new Error("Failed to convert audio."));
          })
          .on("data", (chunk: Buffer) => {
            chunks.push(chunk);
          })
          .on("end", () => {
            console.log("FFmpeg conversion successful.");
            resolve(Buffer.concat(chunks));
          })
          .run(); // This method is for stream processing in some versions of fluent-ffmpeg
      });
    };

    console.log("Converting audio with FFmpeg...");

    const convertedAudioBuffer = await convertAudio();
    // --- End of Conversion Logic ---

    const speechClient = new SpeechClient();
    const audio = {
      content: convertedAudioBuffer.toString("base64"),
    };

    console.log("Converted audio buffer size:", convertedAudioBuffer.length);

    // --- CORRECTED CONFIGURATION ---
    // Updated to use LINEAR16 encoding and 16000 Hz sample rate

    const config = {
      encoding:
        protos.google.cloud.speech.v1.RecognitionConfig.AudioEncoding.LINEAR16,
      sampleRateHertz: 16000,
      languageCode: "en-US",
      model: "latest_short",
      enableAutomaticPunctuation: true,
    };

    console.log("Using config:", config);
    // --- END OF CORRECTION ---

    const requestPayload = {
      audio: audio,
      config: config,
    };

    console.log("Sending clean LINEAR16 audio to Google STT.");
    const [response] = await speechClient.recognize(requestPayload);
    const transcription = response.results
      ?.map((result) => result.alternatives?.[0].transcript)
      .join("\n");

    console.log("SUCCESS! Transcription result:", transcription);

    return NextResponse.json({ transcript: transcription || "" });
  } catch (error: any) {
    console.error("Full STT Error:", error);
    return NextResponse.json(
      { error: "Failed to transcribe audio", details: error.message },
      { status: 500 }
    );
  }
}
