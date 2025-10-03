import { NextRequest } from "next/server";
import { SpeechClient } from "@google-cloud/speech";
import { WebSocketServer } from "ws";

let wss: WebSocketServer | null = null;

// Initialize Google Speech client
const client = new SpeechClient({
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
});

export async function GET(req: NextRequest) {
  if (!wss) {
    wss = new WebSocketServer({ noServer: true });

    wss.on("connection", (socket) => {

      const recognizeStream = client
        .streamingRecognize({
          config: {
            encoding: "LINEAR16",
            sampleRateHertz: 16000,
            languageCode: "en-US",
            enableAutomaticPunctuation: true,
          },
          interimResults: true,
        })
        .on("data", (data: any) => {
          const transcript = (data.results || [])
            .map((r: any) => r.alternatives[0]?.transcript || "")
            .join(" ");
          const isFinal = data.results[0]?.isFinal || false;
          socket.send(JSON.stringify({ transcript, isFinal }));
        })
        .on("error", console.error);

      socket.on("message", (msg: ArrayBuffer) =>
        recognizeStream.write(Buffer.from(msg))
      );
      socket.on("close", () => recognizeStream.end());
    });
  }

  return new Response("WebSocket server initialized");
}