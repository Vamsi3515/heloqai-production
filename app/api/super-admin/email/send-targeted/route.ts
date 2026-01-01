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

    // 9. Send emails with batching, retry logic, and concurrency optimization
    interface EmailSendResult {
      email: string;
      status: string;
      emailId?: string;
      error?: any;
    }

    interface Rule {
      field: string;
      operator: FirebaseFirestore.WhereFilterOp;
      value: any;
    }

    const results: EmailSendResult[] = [];
    let successCount = 0;
    let errorCount = 0;
    const BATCH_SIZE = 5; // Send 5 emails concurrently
    const MAX_RETRIES = 2; // Retry failed emails up to 2 times
    const RETRY_DELAY = 1000; // 1 second delay between retries

    // Helper function to send a single email with retry logic
    async function sendEmailWithRetry(email: string, retries = 0): Promise<{ email: string; status: string; emailId?: string; error?: any }> {
      try {
        const { data, error } = await resend.emails.send({
          from: 'HeloqAI <noreply@updates.heloqai.app>',
          to: email,
          subject: subject,
          html: body,
        });

        if (error) {
          // Retry on failure if retries remaining
          if (retries < MAX_RETRIES) {
            console.log(`Retry ${retries + 1}/${MAX_RETRIES} for ${email}`);
            await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
            return sendEmailWithRetry(email, retries + 1);
          }
          console.error(`Failed to send to ${email} after ${MAX_RETRIES} retries:`, error);
          return { email, status: 'error', error: error.message || error };
        }

        console.log(`✓ Email sent successfully to ${email}`);
        return { email, status: 'sent', emailId: data?.id };
      } catch (err) {
        // Retry on exception if retries remaining
        if (retries < MAX_RETRIES) {
          console.log(`Retry ${retries + 1}/${MAX_RETRIES} for ${email} (exception)`);
          await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
          return sendEmailWithRetry(email, retries + 1);
        }
        console.error(`Exception sending to ${email} after ${MAX_RETRIES} retries:`, err);
        return { email, status: 'error', error: (err as any).message || 'Unknown error' };
      }
    }

    // Process emails in batches with concurrency
    for (let i = 0; i < uniqueEmails.length; i += BATCH_SIZE) {
      const batch = uniqueEmails.slice(i, i + BATCH_SIZE);
      const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
      const totalBatches = Math.ceil(uniqueEmails.length / BATCH_SIZE);
      
      console.log(`\n📧 Processing batch ${batchNumber}/${totalBatches} (${batch.length} emails)...`);

      // Send batch concurrently
      const batchResults = await Promise.all(
        batch.map(email => sendEmailWithRetry(email))
      );

      // Collect results
      batchResults.forEach(result => {
        results.push(result);
        if (result.status === 'sent') {
          successCount++;
        } else {
          errorCount++;
        }
      });

      // Progress logging
      const progress = Math.round(((i + batch.length) / uniqueEmails.length) * 100);
      console.log(`Progress: ${successCount + errorCount}/${uniqueEmails.length} (${progress}%) - ✓ ${successCount} sent, ✗ ${errorCount} failed`);

      // Rate limit protection: wait between batches (except for last batch)
      if (i + BATCH_SIZE < uniqueEmails.length) {
        console.log('Waiting 500ms before next batch...');
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    console.log(`\n✅ Campaign complete: ${successCount} sent, ${errorCount} failed out of ${uniqueEmails.length}`);

    return NextResponse.json({ 
      success: successCount > 0,
      message: `Email campaign completed: ${successCount} sent, ${errorCount} failed out of ${uniqueEmails.length} recipients (${orgSnapshot.size} organisations, ${userSnapshot.size} individual users).`,
      stats: {
        totalRecipients: uniqueEmails.length,
        successCount,
        errorCount,
        organisations: orgSnapshot.size,
        individualUsers: userSnapshot.size
      },
      results
    });

  } catch (error) {
    console.error("Error sending targeted email:", error);
    const errorMessage = (error as any).message || "Internal Server Error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}