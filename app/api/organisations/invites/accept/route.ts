import { NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { FieldValue } from 'firebase-admin/firestore';
import { db } from '@/firebase/admin';

export async function POST(request: Request) {
  try {
    // 1. Check if user is authenticated
    const { userId, sessionClaims } = await auth.protect();

    if (!userId) {
      return new NextResponse(JSON.stringify({ message: 'Authentication required.' }), { status: 401 });
    }

    // 2. Get the token from the request body
    const { token } = await request.json();
    if (!token) {
        return new NextResponse(JSON.stringify({ message: 'Invitation token is missing.' }), { status: 400 });
    }

    // 3. Find the pending invitation in Firestore
    const invitesRef = db.collection('invites');
    const q = invitesRef.where('token', '==', token).where('status', '==', 'pending').limit(1);
    const querySnapshot = await q.get();

    if (querySnapshot.empty) {
        return new NextResponse(JSON.stringify({ message: 'Invitation not found or already used.' }), { status: 404 });
    }
    
    const inviteDoc = querySnapshot.docs[0];
    const inviteData = inviteDoc.data();
    
    // (Optional but recommended) Check for expiration
    const expiresAt = inviteData.expiresAt.toDate();
    if (new Date() > expiresAt) {
        await inviteDoc.ref.update({ status: 'expired' });
        return new NextResponse(JSON.stringify({ message: 'Invitation has expired.' }), { status: 410 });
    }

    // 4. Verify the logged-in user's email matches the invite
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(userId);
    const primaryEmail = user.emailAddresses.find(e => e.id === user.primaryEmailAddressId)?.emailAddress;
    
    if (primaryEmail?.toLowerCase() !== inviteData.email) {
        return new NextResponse(JSON.stringify({ message: 'This invitation is for a different user.' }), { status: 403 });
    }

    // 5. Perform the final actions in a transaction
    await db.runTransaction(async (transaction) => {
        // Update Clerk user metadata
        await clerk.users.updateUserMetadata(userId, {
            publicMetadata: {
                role: inviteData.role,
                organisationId: inviteData.organisationId,
            },
        });

        // Mark the invite as accepted
        transaction.update(inviteDoc.ref, {
            status: 'accepted',
            acceptedByUserId: userId,
            acceptedAt: FieldValue.serverTimestamp(),
        });
    });

    return NextResponse.json({ 
        message: 'Invitation accepted successfully!', 
        organisationId: inviteData.organisationId 
    });

  } catch (error) {
    console.error('[ACCEPT_INVITE_POST]', error);
    return new NextResponse(JSON.stringify({ message: 'Internal Server Error' }), { status: 500 });
  }
}