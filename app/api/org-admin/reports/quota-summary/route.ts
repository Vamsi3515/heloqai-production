import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { format } from 'date-fns';

export async function POST(req: Request) {
  try {
    // 1. Authenticate and authorize the org admin
    const { sessionClaims } = await auth();
    const metadata = sessionClaims?.metadata as { organisationId?: string, role?: string } || {};
    const orgId = metadata.organisationId;

    if (!orgId || metadata.role !== 'org_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // 2. Fetch all necessary data in parallel for efficiency
    const [orgDoc, usersSnapshot, interviewsSnapshot] = await Promise.all([
      db.collection('organisations').doc(orgId).get(),
      db.collection('users').where('orgId', '==', orgId).count().get(),
      db.collection('interviews').where('orgId', '==', orgId).count().get()
    ]);

    if (!orgDoc.exists) {
      return NextResponse.json({ error: "Organisation not found." }, { status: 404 });
    }
    const orgData = orgDoc.data()!;
    const usersCount = usersSnapshot.data().count;
    const interviewsUsed = interviewsSnapshot.data().count;

    // 3. Set up the PDF document and fonts
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const { width, height } = page.getSize();

    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const black = rgb(0, 0, 0);
    const gray = rgb(0.3, 0.3, 0.3);

    // 4. Write content to the PDF
    let y = height - 70; // Start position from top

    // -- Header --
    page.drawText(`Quota Usage Summary - Eloquai Bussiness`, { x: 50, y, font: helveticaBold, size: 28, color: black });
    y -= 20;
    page.drawText(`${orgData.orgName}`, { x: 50, y, font: helvetica, size: 16, color: gray });
    y -= 15;
    page.drawText(`Report Generated on: ${format(new Date(), 'MMMM d, yyyy')}`, { x: 50, y, font: helvetica, size: 10, color: gray });
    
    y -= 50; // Add space

    // -- Plan Details --
    page.drawText('Subscription Details', { x: 50, y, font: helveticaBold, size: 18, color: black });
    y -= 25;
    page.drawText(`Current Plan:`, { x: 50, y, font: helvetica, size: 12, color: gray });
    page.drawText(`${orgData.activePlan.planName}`, { x: 200, y, font: helveticaBold, size: 12, color: black });
    y -= 20;
    page.drawText(`Status:`, { x: 50, y, font: helvetica, size: 12, color: gray });
    page.drawText(`${orgData.activePlan.planStatus.toUpperCase()}`, { x: 200, y, font: helveticaBold, size: 12, color: black });
    y -= 20;
    if (orgData.activePlan.endDate && orgData.activePlan.planStatus === 'active') {
      page.drawText(`Renews On:`, { x: 50, y, font: helvetica, size: 12, color: gray });
      page.drawText(`${format(new Date(orgData.activePlan.endDate), 'MMMM d, yyyy')}`, { x: 200, y, font: helveticaBold, size: 12, color: black });
    }

    y -= 50; // Add space

    // -- Usage Metrics --
    page.drawText('Current Usage', { x: 50, y, font: helveticaBold, size: 18, color: black });
    y -= 25;
    page.drawText(`User Seats:`, { x: 50, y, font: helvetica, size: 12, color: gray });
    page.drawText(`${usersCount} / ${orgData.activePlan.maxUsers}`, { x: 200, y, font: helveticaBold, size: 12, color: black });
    y -= 20;
    page.drawText(`Interviews Used:`, { x: 50, y, font: helvetica, size: 12, color: gray });
    page.drawText(`${interviewsUsed} / ${orgData.activePlan.features.maxInterviews}`, { x: 200, y, font: helveticaBold, size: 12, color: black });
    
    // 5. Save the PDF to a buffer
    const pdfBytes = await pdfDoc.save();

    // 6. Return the PDF as a file download
    const filename = `quota-summary-${orgData.orgName.replace(/\s/g, '-')}-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
    const buffer = Buffer.from(pdfBytes);
    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error("Error generating PDF report:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}