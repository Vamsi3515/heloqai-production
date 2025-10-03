import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ orgId: string }> }
) {
  try {
    const { sessionClaims } = await auth();
    // 1. Ensure the user is a super_admin
    const metadata = sessionClaims?.metadata as { role?: string } | undefined;
    if (metadata?.role !== 'super_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { orgId } = await params;
    if (!orgId) {
      return NextResponse.json({ error: "Organisation ID is required." }, { status: 400 });
    }
    
    // 2. Delete the main organisation document from Firestore
    await db.collection('organisations').doc(orgId).delete();
    
    // NOTE: See important note below about deleting associated user/interview data.

    return NextResponse.json({ success: true, message: "Organisation deleted successfully." });

  } catch (error) {
    console.error("Error deleting organisation:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}