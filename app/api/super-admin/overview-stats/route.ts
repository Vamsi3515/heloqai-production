import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";

export async function GET() {
  try {
    const { sessionClaims } = await auth();

    // Define the expected metadata type
    interface Metadata {
      role?: string;
      [key: string]: any;
    }

    // 1. Ensure the user is a super_admin
    const metadata = sessionClaims?.metadata as Metadata | undefined;
    if (metadata?.role !== 'super_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // 2. Fetch all necessary data in parallel for performance
    const [orgsSnapshot, interviewsSnapshot] = await Promise.all([
      db.collection("organisations").get(),
      db.collection("interviews").count().get()
    ]);

    const organisations = orgsSnapshot.docs.map(doc => doc.data());

    // 3. Process and aggregate the data
    const totalOrgs = organisations.length;
    
    const activeOrgs = organisations.filter(
      org => org.activePlan?.planStatus === 'active'
    ).length;
    
    const totalRevenue = organisations.reduce((sum, org) => {
      const orgPayments = org.payment || [];
      const orgTotal = orgPayments.reduce((orgSum: number, payment: any) => orgSum + (payment.amount || 0), 0);
      return sum + orgTotal;
    }, 0);
    
    const interviewsConsumed = interviewsSnapshot.data().count;

    // 4. Assemble the response payload
    const stats = {
      totalOrgs,
      activeOrgs,
      totalRevenue,
      interviewsConsumed,
    };

    return NextResponse.json(stats);

  } catch (error) {
    console.error("Error fetching super admin overview stats:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}