import pkg from "@clerk/nextjs/server";
const { clerkClient } = pkg;
import { adminAuth as firebaseAdminAuth } from "./firebaseAdmin.js";

const createSuperAdmin = async () => {
  console.log("🚀 Starting super admin creation process...");

  const email = process.argv[2];
  const password = process.argv[3];

  if (!email || !password) {
    console.error("❌ Error: Please provide an email and password.");
    console.log(
      "Usage: node scripts/create-super-admin.js <email> <password>"
    );
    process.exit(1);
  }

  let clerkUserId = null;

  try {
    // 1. Create Clerk user
    console.log(`Creating user ${email} in Clerk...`);
    const clerkUser = await clerkClient.users.createUser({
      emailAddress: [email],
      password,
      publicMetadata: {
        role: "super_admin",
      },
    });
    clerkUserId = clerkUser.id;
    console.log(`✅ Clerk user created: ${clerkUserId}`);

    // 2. Create Firebase user
    console.log(`Creating user ${email} in Firebase Auth...`);
    const firebaseUser = await firebaseAdminAuth.createUser({
      uid: clerkUserId,
      email,
      password,
    });

    console.log(`✅ Firebase user created: ${firebaseUser.uid}`);
    console.log("🎉 Super admin created successfully!");
  } catch (error) {
    console.error("❌ Error creating super admin:", error);

    if (clerkUserId) {
      console.log("Rolling back Clerk user...");
      await clerkClient.users.deleteUser(clerkUserId);
    }

    process.exit(1);
  }
};

createSuperAdmin();