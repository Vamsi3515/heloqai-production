import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";
import { Timestamp } from "firebase-admin/firestore";

// This object acts as the source of truth for predefined plan limits
const BUSINESS_PLANS: { [key: string]: any } = {
  startup: {
    planName: "StartUp Edge",
    price: 4999,
    users: 200,
    interviews: 1000,
  },
  growth: {
    planName: "Growth Team",
    price: 9999,
    users: 300,
    interviews: 1500,
  },
  elite: {
    planName: "Elite Hiring Suite",
    price: 19999,
    users: 500,
    interviews: 2500,
  },
};

export async function GET(req: Request) {
  try {
    const { userId, sessionClaims } = await auth.protect();

    const publicMetadataResponse = await fetch(
      new URL("/api/clerk/metadata/public", req.url).toString(),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId }),
      }
    );

    const publicMetadata = await publicMetadataResponse.json();

    // 1. Direct and secure authorization check
    const orgId = publicMetadata.organisationId as string;
    if (!userId || !orgId || publicMetadata.role !== "org_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // 2. Fetch the organisation's main document from Firestore
    const orgDoc = await db.collection("organisations").doc(orgId).get();
    if (!orgDoc.exists) {
      return NextResponse.json({ error: "Organisation not found" }, { status: 404 });
    }
    const organisationData = orgDoc.data()!;

    // 3. Fetch all necessary data concurrently for performance
    const now = new Date();
    const startOfCurrentMonth = Timestamp.fromDate(new Date(now.getFullYear(), now.getMonth(), 1));
    const startOfPreviousMonth = Timestamp.fromDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));

    const [
      interviewsUsedSnapshot,
      currentMonthSnapshot,
      prevMonthSnapshot,
      recentInterviewsSnapshot,
      usersSnapshot
    ] = await Promise.all([
      db.collection('interviews').where('orgId', '==', orgId).count().get(),
      db.collection('interviews').where('orgId', '==', orgId).where('createdAt', '>=', startOfCurrentMonth).count().get(),
      db.collection('interviews').where('orgId', '==', orgId).where('createdAt', '>=', startOfPreviousMonth).where('createdAt', '<', startOfCurrentMonth).count().get(),
      db.collection('interviews').where('orgId', '==', orgId).orderBy('createdAt', 'desc').limit(5).get(),
      db.collection("users").where("orgId", "==", orgId).get()
    ]);

    // 4. Process the fetched data
    const interviewsUsed = interviewsUsedSnapshot.data().count;
    const interviewsThisMonth = currentMonthSnapshot.data().count;
    const interviewsLastMonth = prevMonthSnapshot.data().count;
    const members = usersSnapshot.docs.map(doc => doc.data());
    
    const recentInterviews = recentInterviewsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        candidate: data.candidateName || 'N/A',
        date: new Date(data.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        status: data.status || 'Unknown',
      };
    });
    
    const monthlyChangePercentage = interviewsLastMonth > 0
      ? Math.round(((interviewsThisMonth - interviewsLastMonth) / interviewsLastMonth) * 100)
      : (interviewsThisMonth > 0 ? 100 : 0);

    const currentPlanName = organisationData.activePlan.planName;
    const planKey = Object.keys(BUSINESS_PLANS).find(
      (key) => BUSINESS_PLANS[key].planName === currentPlanName
    );
    
    const interviewsLimit = planKey ? BUSINESS_PLANS[planKey].interviews : (organisationData.activePlan.maxInterviews || 0);
    const usersLimit = planKey ? BUSINESS_PLANS[planKey].users : (organisationData.activePlan.maxUsers || 0);

    // 5. Assemble the final, fully dynamic payload
    const dashboardData = {
      overview: {
        planName: currentPlanName,
        pendingAmount: organisationData.activePlan.planStatus === 'pending' ? organisationData.activePlan.pendingAmount : 0,
        interviewsUsed: interviewsUsed,
        interviewsLimit: interviewsLimit,
        usersCount: members.length,
        usersLimit: usersLimit,
        interviewsThisMonth: interviewsThisMonth,
        monthlyChangePercentage: monthlyChangePercentage,
        recentInterviews: recentInterviews,
        endDate: organisationData.activePlan.endDate || null,
      },
      users: members.map(m => ({
        id: m.userId,
        name: `${m.firstName || ''} ${m.lastName || ''}`.trim() || m.email,
        email: m.email,
        role: m.role || 'user',
        status: m.status || 'Active',
      })),
      billing: {
        planName: currentPlanName,
        planStatus: organisationData.activePlan.planStatus,
        features: organisationData.activePlan.features || [],
        paymentHistory: organisationData.payment || [],
      },
    };

    return NextResponse.json(dashboardData);

  } catch (error) {
    console.error("Error fetching admin dashboard data:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}