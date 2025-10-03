import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";
import { Resend } from 'resend';

// Initialize Resend with your API key from .env.local
const resend = new Resend(process.env.RESEND_API_KEY);

// You must export a named function corresponding to the HTTP method (POST)
export async function POST(req: Request) {
  try {
    // 1. Authenticate the super admin
    const { sessionClaims } = await auth();
    const metadata = sessionClaims?.metadata as { role?: string } | undefined;
    if (metadata?.role !== 'super_admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // 2. Get the filtering rules and email content from the request
    const { rules, subject, body } = await req.json();
    if (!rules || !Array.isArray(rules) || rules.length === 0 || !subject || !body) {
        return NextResponse.json({ error: "Invalid request body. Rules, subject, and body are required." }, { status: 400 });
    }

    // 3. Dynamically build the Firestore query based on the rules
    let query: FirebaseFirestore.Query = db.collection('organisations');
    rules.forEach((rule: { field: string, operator: FirebaseFirestore.WhereFilterOp, value: any }) => {
      // Basic validation for the rule
      if (rule.field && rule.operator && rule.value) {
        query = query.where(rule.field, rule.operator, rule.value);
      }
    });

    // 4. Execute the query to get the target organisations
    const snapshot = await query.get();
    if (snapshot.empty) {
        return NextResponse.json({ message: "No recipients found matching the criteria." });
    }
    
    // 5. Create a simple array of recipient email addresses
    const recipientEmails = snapshot.docs.map(doc => doc.data().admin.email);
    if (recipientEmails.length === 0) {
        return NextResponse.json({ message: "Found matching organisations, but no admin emails were present." });
    }

    console.log(`Emails will be sent to: ${recipientEmails.join(", ")}`);

    await resend.emails.send({
        from: 'Eloqu AI <noreply.eloquaiapp.tech>',
        to: recipientEmails,
        subject: subject,
        html: body,
    });

    return NextResponse.json({ success: true, message: `Email campaign sent to ${recipientEmails.length} recipients.` });

  } catch (error) {
    console.error("Error sending targeted email:", error);
    const errorMessage = (error as any).message || "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}