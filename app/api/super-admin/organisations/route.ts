import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";

export async function GET() {
  try {
    const { sessionClaims } = await auth();

    // 1. Ensure the user is a super_admin
    const role = (sessionClaims?.metadata as { role?: string })?.role;
    
    if (role !== 'super_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // 2. Fetch all organisation documents
    const orgsSnapshot = await db.collection("organisations").orderBy("createdAt", "desc").get();
    const organisations = orgsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // 3. For each organisation, run a query to count its used interviews
    const enrichedOrgs = await Promise.all(
      organisations.map(async (org) => {
        const interviewsSnapshot = await db.collection('interviews')
          .where('orgId', '==', org.id)
          .count()
          .get();
          
        return {
          ...org,
          interviewsUsed: interviewsSnapshot.data().count,
        };
      })
    );

    return NextResponse.json(enrichedOrgs);

  } catch (error) {
    console.error("Error fetching organisations for super admin:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}