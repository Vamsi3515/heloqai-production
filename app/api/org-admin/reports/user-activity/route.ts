import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";
import { Timestamp } from "firebase-admin/firestore";
import { format } from 'date-fns';

export async function POST(req: Request) {
  try {
    const { sessionClaims } = await auth();
    const orgId = (sessionClaims?.metadata as { organisationId?: string, role?: string })?.organisationId;
    const role = (sessionClaims?.metadata as { organisationId?: string, role?: string })?.role;

    // 1. Authenticate and authorize the org admin
    if (!orgId || role !== 'org_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { startDate, endDate } = await req.json();
    if (!startDate || !endDate) {
      return NextResponse.json({ error: "Start date and end date are required." }, { status: 400 });
    }

    // 2. Query Firestore for interviews within the date range for that specific org
    const interviewsQuery = db.collection('interviews')
          .where('orgId', '==', orgId)
          .where('createdAt', '>=', startDate) // Use the date string directly
          .where('createdAt', '<=', endDate)   // Use the date string directly
          .orderBy('createdAt', 'desc');
      
    const snapshot = await interviewsQuery.get();
    if (snapshot.empty) {
      return NextResponse.json({ error: "No activity found for the selected period." }, { status: 404 });
    }

    // 3. Construct the CSV string
    const headers = "Candidate,Date,Status,Duration (mins),Role\n";
    const rows = snapshot.docs.map(doc => {
      const data = doc.data();
      // Sanitize data to prevent CSV injection by escaping quotes
      const candidate = `"${data.candidateName?.replace(/"/g, '""') || 'N/A'}"`;
      const date = format(new Date(data.createdAt), 'yyyy-MM-dd HH:mm');
      const status = `"${data.status || 'N/A'}"`;
      const duration = data.duration || 0;
      const role = `"${data.jobRole?.replace(/"/g, '""') || 'N/A'}"`;
      return [candidate, date, status, duration, role].join(',');
    }).join('\n');

    const csvContent = headers + rows;

    // 4. Return the CSV content as a file download
    return new Response(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="user-activity-report-${format(new Date(), 'yyyy-MM-dd')}.csv"`,
      },
    });

  } catch (error) {
    console.error("Error generating user activity report:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}