import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import { adminAuth, adminDb } from "@/lib/firebaseAdmin";

const ADMIN_JWT_SECRET = new TextEncoder().encode(process.env.ADMIN_JWT_SECRET!);

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing token" }, { status: 401 });
    }

    const idToken = authHeader.split(" ")[1];
    const decoded = await adminAuth.verifyIdToken(idToken);

    const doc = await adminDb.collection("admins").doc(decoded.uid).get();
    if (!doc.exists) {
      return NextResponse.json({ error: "Not an admin" }, { status: 403 });
    }

    const role = doc.data()?.role;

    const sessionToken = await new SignJWT({ uid: decoded.uid, role })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(ADMIN_JWT_SECRET);

      console.log("NEXT_PUBLIC_NODE_ENV : ", process.env.NEXT_PUBLIC_NODE_ENV);

    // ✅ Use NextResponse to attach cookie
    const res = NextResponse.json({ role });
    res.cookies.set({
      name: "admin_rbac",
      value: sessionToken,
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return res;
  } catch (err: any) {
    console.error("Admin verify-token error:", err);
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}