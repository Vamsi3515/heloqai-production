import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {

  const body = await req.json();
  const { uid, conversationId, history } = body;

  if (!uid || !conversationId || !history) {
    return NextResponse.json(
      { message: "Missing interviewId, userId, or transcript in request body." },
      { status: 400 }
    );
  }

  const GEMINI_RESPONSE_SCHEMA = {
    type: "OBJECT",
    properties: {
      overallSummary: { type: "STRING" },
      overallScore: { type: "INTEGER" },
      metrics: {
        type: "OBJECT",
        properties: {
          fluency: { type: "INTEGER" },
          clarity: { type: "INTEGER" },
          relevance: { type: "INTEGER" },
          confidence: { type: "INTEGER" }
        },
        required: ["fluency", "clarity", "relevance", "confidence"]
      },
      strengths: { type: "ARRAY", items: { type: "STRING" } },
      improvements: { type: "ARRAY", items: { type: "STRING" } },
      questionBreakdown: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            question: { type: "STRING" },
            yourAnswer: { type: "STRING" },
            aiFeedback: { type: "STRING" }
          },
          required: ["question", "yourAnswer", "aiFeedback"]
        }
      },
      suggestions: { type: "ARRAY", items: { type: "STRING" } }
    },
    required: [
      "overallSummary",
      "overallScore",
      "metrics",
      "strengths",
      "improvements",
      "questionBreakdown",
      "suggestions"
    ]
  };

  try {
    const geminiPayload = {
      contents: history,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: GEMINI_RESPONSE_SCHEMA
      }
    };

    const geminiApiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GOOGLE_GEMINI_API_KEY}`;

    const geminiResponse = await fetch(geminiApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(geminiPayload)
    });

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("Gemini API error:", errorText);
      return NextResponse.json({ message: `Gemini API failed: ${errorText}` }, { status: geminiResponse.status });
    }

    const geminiResult = await geminiResponse.json();
    const jsonString = geminiResult?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!jsonString) {
      return NextResponse.json({ message: "Invalid Gemini response structure." }, { status: 500 });
    }

    return NextResponse.json({
      message: "AI feedback generated successfully!",
      feedbackId: conversationId,
      response: jsonString
    });
  } catch (error: any) {
    console.error("Error:", error);
    return NextResponse.json({ message: "Internal server error", error: error.message }, { status: 500 });
  }
};