import { NextResponse } from "next/server";

export async function POST(req: Request) {
    console.log("debug-audio request");
  try {
    const form = await req.formData();
    const file = form.get("audio") as File | null;

    if (!file) {
      return NextResponse.json({ error: "no audio" }, { status: 400 });
    }

    // echo some basic info
    console.log("debug-audio:", file.type, file.size, file.name);

    // just stream it back so the browser can play it
    const arrayBuffer = await file.arrayBuffer();
    return new NextResponse(arrayBuffer, {
      headers: {
        "Content-Type": file.type || "audio/webm",
        "Content-Disposition": `inline; filename=${file.name || "debug.webm"}`,
      },
    });
  } catch (e) {
    console.error("debug-audio error", e);
    return NextResponse.json({ error: "fail" }, { status: 500 });
  }
}
