import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const data = await req.json();
  console.log("[Transcript Debug]", {
    transcript: data.transcript,
    device: data.device,
    userId: data.userId,
    timestamp: data.timestamp,
  });
  return NextResponse.json({ status: "ok" });
}