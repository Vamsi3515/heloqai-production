import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";
import { format, subMonths } from "date-fns";

export async function GET() {
  try {
    // 1. Authenticate the super admin
    const { sessionClaims } = await auth();
    // 1. Ensure the user is a super_admin
    const metadata = sessionClaims?.metadata as { role?: string } | undefined;
    if (metadata?.role !== "super_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    // 2. Fetch all organisation documents
    const orgsSnapshot = await db.collection("organisations").get();

    // 3. Aggregate payments by month for the last 12 months
    const revenueByMonth: { [key: string]: number } = {};
    const now = new Date();

    // Initialize the last 12 months with 0 revenue
    for (let i = 11; i >= 0; i--) {
      const month = subMonths(now, i);
      const monthKey = format(month, "MMM yyyy"); // e.g., "Sep 2025"
      revenueByMonth[monthKey] = 0;
    }

    orgsSnapshot.docs.forEach((doc) => {
      const payments = doc.data().payment || [];
      payments.forEach((payment: any) => {
        if (payment.purchasedAt && payment.amount) {
          const paymentDate = new Date(payment.purchasedAt);
          const monthKey = format(paymentDate, "MMM yyyy");
          if (revenueByMonth.hasOwnProperty(monthKey)) {
            revenueByMonth[monthKey] += payment.amount;
          }
        }
      });
    });

    // 4. Format the data for the Recharts library
    const chartData = Object.keys(revenueByMonth).map((monthKey) => ({
      name: monthKey,
      revenue: revenueByMonth[monthKey],
    }));

    return NextResponse.json(chartData);
  } catch (error) {
    console.error("Error fetching revenue chart data:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
