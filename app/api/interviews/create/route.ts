import { NextResponse } from "next/server";
import { db } from "@/firebase/admin";

export async function POST(req: Request) {
  const { uid } = await req.json();

  try {
    const snapshot = await db.collection("users").doc(uid).collection("conversations").orderBy("createdAt", "desc").get();
    
    const interviews = snapshot.docs.map(doc => ({
      interviewId: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ interviews });
  } catch (error) {
    console.error("Error fetching interviews:", error);
    return NextResponse.json({ error: "Failed to fetch interviews" }, { status: 500 });
  }
}