import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";

export async function GET() {
  try {
    const { sessionClaims } = await auth();
    // 1. Ensure the user is a super_admin
    const metadata = sessionClaims?.metadata as { role?: string } | undefined;
    if (metadata?.role !== 'super_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // 2. Fetch all organisation documents
    const orgsSnapshot = await db.collection("organisations").get();
    
    // 3. Flatten all payment arrays into a single list of transactions
    const allTransactions = orgsSnapshot.docs.flatMap(doc => {
        const orgData = doc.data();
        const payments = orgData.payment || [];
        // Add organisation info to each payment object
        return payments.map((payment: any) => ({
            ...payment,
            orgName: orgData.orgName,
            orgId: orgData.orgId,
        }));
    });

    // 4. Sort transactions by date, newest first
    allTransactions.sort((a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime());

    return NextResponse.json(allTransactions);

  } catch (error) {
    console.error("Error fetching billing data for super admin:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}