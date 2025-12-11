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

    // 3. Query both organisations and users collections based on the rules
    const recipientEmails: string[] = [];

    // Query organisations collection
    let orgQuery: FirebaseFirestore.Query = db.collection('organisations');
    rules.forEach((rule: { field: string, operator: FirebaseFirestore.WhereFilterOp, value: any }) => {
      if (rule.field && rule.operator && rule.value) {
        orgQuery = orgQuery.where(rule.field, rule.operator, rule.value);
      }
    });

    // Query users collection
    let userQuery: FirebaseFirestore.Query = db.collection('users');
    rules.forEach((rule: { field: string, operator: FirebaseFirestore.WhereFilterOp, value: any }) => {
      if (rule.field && rule.operator && rule.value) {
        userQuery = userQuery.where(rule.field, rule.operator, rule.value);
      }
    });

    // 4. Execute both queries
    const [orgSnapshot, userSnapshot] = await Promise.all([
      orgQuery.get(),
      userQuery.get()
    ]);

    // 5. Collect emails from organisations (admin.email)
    if (!orgSnapshot.empty) {
      orgSnapshot.docs.forEach(doc => {
        const orgData = doc.data();
        if (orgData.admin?.email) {
          recipientEmails.push(orgData.admin.email);
        }
      });
    }

    // 6. Collect emails from individual users (email field)
    if (!userSnapshot.empty) {
      userSnapshot.docs.forEach(doc => {
        const userData = doc.data();
        if (userData.email) {
          recipientEmails.push(userData.email);
        }
      });
    }

    // 7. Check if we have any recipients
    if (recipientEmails.length === 0) {
        return NextResponse.json({ message: "No recipients found matching the criteria." });
    }

    // 8. Remove duplicates (in case someone is both org admin and individual user)
    const uniqueEmails = [...new Set(recipientEmails)];

    console.log(`Emails will be sent to: ${uniqueEmails.join(", ")}`);
    console.log(`Total recipients: ${uniqueEmails.length} (${orgSnapshot.size} organisations, ${userSnapshot.size} individual users)`);

    // Send email using Resend
    // NOTE: Using verified domain updates.heloqai.app
    const { data, error } = await resend.emails.send({
        from: 'HeloqAI <noreply@updates.heloqai.app>',
        to: uniqueEmails,
        subject: subject,
        html: body,
    });

    if (error) {
      console.error("Resend API error:", error);
      return NextResponse.json({ 
        success: false, 
        error: "Failed to send emails", 
        details: error 
      }, { status: 500 });
    }

    console.log("Email sent successfully:", data);
    return NextResponse.json({ 
      success: true, 
      message: `Email campaign sent to ${uniqueEmails.length} recipients (${orgSnapshot.size} organisations, ${userSnapshot.size} individual users).`,
      emailIds: data,
      stats: {
        totalRecipients: uniqueEmails.length,
        organisations: orgSnapshot.size,
        individualUsers: userSnapshot.size
      }
    });

  } catch (error) {
    console.error("Error sending targeted email:", error);
    const errorMessage = (error as any).message || "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}