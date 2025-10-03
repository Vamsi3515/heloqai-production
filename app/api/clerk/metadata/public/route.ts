import { clerkClient } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    console.log("Raw request body:", body);
    
    if (!body) {
      return Response.json({ error: "Request body is empty" }, { status: 400 });
    }

    const { userId } = JSON.parse(body);

    if (!userId) {
      return Response.json({ error: "Missing userId" }, { status: 400 });
    }

    const client = await clerkClient();
    const user = await client.users.getUser(userId);

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json(user.publicMetadata);
  } catch (error) {
    console.error("Error in /api/clerk/metadata/public:", error);
    return Response.json({ error: "Failed to parse request or fetch user data" }, { status: 500 });
  }
}