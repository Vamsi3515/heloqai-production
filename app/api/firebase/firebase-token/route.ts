import { NextResponse } from 'next/server';
import { auth as clerkAuth, clerkClient } from '@clerk/nextjs/server';
import { auth as adminAuth } from '@/firebase/admin';

export async function GET() {
  try {
    const { userId } = await clerkAuth();

    // This check is important and correct
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Fetch the user's data from Clerk
    // CORRECTED: Use clerkClient instance
    const clerk = await clerkClient();
    const clerkUser = await clerk.users.getUser(userId);
    const customClaims = clerkUser.publicMetadata;

    // 2. Pass the entire metadata object as custom claims into the token
    const customToken = await adminAuth.createCustomToken(userId, customClaims);

    return NextResponse.json({ token: customToken });

  } catch (error) {
    console.error("🔥 Error creating Firebase custom token:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}