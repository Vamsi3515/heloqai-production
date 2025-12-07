import { db } from "@/firebase/admin";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest, { params }: { params: { id: string, companyName : string } }) {
  const conversationId = params.id;
  const companyName = params.companyName;

  try {
    const uid = req.headers.get("x-user-id");

    if (!uid || !conversationId) {
      return new Response(
        JSON.stringify({ success: false, message: "Missing uid or conversationId." }),
        { status: 400 }
      );
    }

    // Try multiple normalized keys to handle differences in how company names
    // were stored (spaces vs encoded, slugified, etc.). This makes the lookup
    // robust when callers pass "Goldman Sachs" but the doc id is stored as
    // "Goldman%20Sachs" or a slug like "goldman-sachs".
    const normalizeSlug = (s: string) =>
      String(s)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    const candidates = [
      companyName,
      encodeURIComponent(companyName),
      companyName.replace(/\s+/g, "%20"),
      normalizeSlug(companyName),
    ].filter(Boolean) as string[];

    let doc: FirebaseFirestore.DocumentSnapshot | null = null;
    let usedKey: string | null = null;

    for (const key of candidates) {
      try {
        const feedbackRef = db
          .collection("users")
          .doc(uid)
          .collection("conversations")
          .doc(conversationId)
          .collection("feedback")
          .doc(key);

        const d = await feedbackRef.get();
        if (d.exists) {
          doc = d;
          usedKey = key;
          break;
        }
      } catch (e) {
        console.warn("Error checking feedback doc for key", key, e);
      }
    }

    if (!doc) {
      return new Response(
        JSON.stringify({ success: false, message: "Feedback not found." }),
        { status: 404 }
      );
    }

    const feedback = doc.data();
    return new Response(JSON.stringify({ success: true, feedback, docKey: usedKey }), { status: 200 });
  } catch (error: any) {
    console.error("Error fetching feedback from Firestore:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || "Internal server error." }),
      { status: 500 }
    );
  }
}