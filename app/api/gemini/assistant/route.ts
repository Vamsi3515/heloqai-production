import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GEMINI_API_KEY! });

export async function POST(req: Request) {
  const { history } = await req.json();

  const chat = await ai.chats.create({
    model: "gemini-2.0-flash", 
    history,
  });

  const last = history[history.length - 1].parts[0].text;

  const res = await chat.sendMessage({ message: last });
  const responseText = res.text;

  return new Response(JSON.stringify({ response: responseText }), {
    headers: { "Content-Type": "application/json" },
  });
}