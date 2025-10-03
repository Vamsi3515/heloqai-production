import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_rbac");

  if (!session) {
    return NextResponse.json({ message: "❌ No admin_rbac cookie found" });
  }

  return NextResponse.json({
    message: "✅ Cookie found",
    name: session.name,
    value: session.value.slice(0, 20) + "...",
  });
}
