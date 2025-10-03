import { NextRequest, NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { db } from "@/firebase/admin";

export async function DELETE(req: NextRequest, context: { params: Promise<{ userId: string }> }) {
  const { userId } = await context.params;
  try {
    const { sessionClaims } = await auth();
    const clerk = await clerkClient();
    const adminOrgId = (
      sessionClaims?.metadata as { organisationId?: string; role?: string }
    )?.organisationId;
    const adminRole = (
      sessionClaims?.metadata as { organisationId?: string; role?: string }
    )?.role;

    // 1. Authorize: Ensure the requester is an org_admin
    if (!adminOrgId || adminRole !== "org_admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const userToDeleteId = userId;
    if (!userToDeleteId) {
      return NextResponse.json(
        { error: "User ID is required." },
        { status: 400 }
      );
    }

    const userToDelete = await clerk.users.getUser(userToDeleteId);
    const userToDeleteOrgId = userToDelete.publicMetadata?.organisationId;

    if (userToDeleteOrgId !== adminOrgId) {
      return NextResponse.json(
        {
          error:
            "Permission denied: User does not belong to your organization.",
        },
        { status: 403 }
      );
    }

    await clerk.users.deleteUser(userToDeleteId);
    await db.collection("users").doc(userToDeleteId).delete();
    await db.collection("users").doc(userToDeleteId).delete();

    // Note: You may also want to delete their interviews or other associated data here.

    return NextResponse.json({
      success: true,
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
