import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(req: Request) {
  try {
    const { sessionClaims } = await auth();
    const metadata = sessionClaims?.metadata as { role?: string } | undefined;
    if (metadata?.role !== 'super_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { title, description, link, imageUrl, status, expiry } = body;

    if (!title || !description || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // You can use a specific document ID for the single, current announcement
    const announcementRef = db.collection("platform_settings").doc("announcement");

    await announcementRef.set({
      title,
      description,
      link: link || null,
      imageUrl: imageUrl || null,
      status, // 'active' or 'inactive'
      expiry: expiry ? new Date(expiry) : null,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, message: "Announcement published successfully." });

  } catch (error) {
    console.error("Error publishing announcement:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}