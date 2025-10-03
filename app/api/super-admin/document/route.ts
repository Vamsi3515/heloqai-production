import { NextResponse, NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

// --- To FETCH a document ---
export async function GET(req: NextRequest) {
  try {
    const { sessionClaims } = await auth();
    const role = (sessionClaims?.metadata as { role?: string })?.role;
    if (role !== 'super_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    const { searchParams } = new URL(req.url);
    const docId = searchParams.get('id');
    
    if (!docId) return NextResponse.json({ error: "Document ID is required." }, { status: 400 });

    const docRef = db.collection("organisations").doc(docId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) return NextResponse.json({ error: "Document not found." }, { status: 404 });

    return NextResponse.json(docSnap.data());

  } catch (error) {
    console.error("Error fetching document:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


// --- To UPDATE a document ---
export async function POST(req: Request) {
  try {
    const { sessionClaims } = await auth();
    const role = (sessionClaims?.metadata as { role?: string })?.role;
    if (role !== 'super_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    
    const { docId, data } = await req.json();
    if (!docId || !data) return NextResponse.json({ error: "Document ID and data are required." }, { status: 400 });

    const docRef = db.collection("organisations").doc(docId);
    
    // Use update to avoid overwriting the entire document
    await docRef.update({
      ...data,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, message: "Document updated successfully." });

  } catch (error) {
    console.error("Error updating document:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}