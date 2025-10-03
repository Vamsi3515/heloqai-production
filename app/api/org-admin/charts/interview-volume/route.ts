import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";
import { Timestamp } from "firebase-admin/firestore";
import { format, subDays, eachDayOfInterval, startOfDay } from 'date-fns';

export async function GET() {
  try {
    // 1. Authenticate and get the user's organisation ID
    const { sessionClaims } = await auth();
    const metadata = sessionClaims?.metadata as { organisationId?: string, role?: string } || {};
    const orgId = metadata.organisationId;

    if (!orgId || metadata.role !== 'org_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // 2. Define the date range for the last 30 days
    const endDate = new Date();
    const startDate = subDays(endDate, 29);

    // 3. Query Firestore for interviews within this date range
    const interviewsQuery = db.collection('interviews')
      .where('orgId', '==', orgId)
      .where('createdAt', '>=', startDate.toISOString());

    const snapshot = await interviewsQuery.get();
    
    // 4. Aggregate the data by day
    const dailyCounts: { [key: string]: number } = {};
    const interval = eachDayOfInterval({ start: startDate, end: endDate });

    // Initialize all 30 days with a count of 0
    interval.forEach(day => {
        dailyCounts[format(day, 'MMM d')] = 0;
    });

    // Populate the counts with data from Firestore
    snapshot.docs.forEach(doc => {
        const interviewDate = new Date(doc.data().createdAt);
        const dayKey = format(interviewDate, 'MMM d');
        if (dailyCounts.hasOwnProperty(dayKey)) {
            dailyCounts[dayKey]++;
        }
    });

    // 5. Format the data for the Recharts library
    const chartData = Object.keys(dailyCounts).map(dayKey => ({
        name: dayKey,
        interviews: dailyCounts[dayKey],
    }));

    return NextResponse.json(chartData);

  } catch (error) {
    console.error("Error fetching interview volume data:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}