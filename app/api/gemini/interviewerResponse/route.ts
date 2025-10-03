import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GEMINI_API_KEY!,
});

export async function POST(req: NextRequest) {
  try {
    const { history } = await req.json();

    const chat = await genAI.chats.create({
      model: "gemini-2.5-flash",
      history: history || [],
    });

    const last = history[history.length - 1].parts[0].text;

    const result = await chat.sendMessage({message:last});

    return NextResponse.json({ response: result.text });
  } catch (err) {
    console.error("Gemini error:", err);
    return NextResponse.json({ error: "Failed to fetch response" }, { status: 500 });
  }
}