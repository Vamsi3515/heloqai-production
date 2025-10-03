import OpenAI from 'openai';
import { NextRequest, NextResponse } from 'next/server';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export const POST = async (req: NextRequest) => {

  try {
    const body = await req.json();
    const { uid, conversationId, history } = body;

    if (!uid || !conversationId || !history) {
      return NextResponse.json(
        { message: "Missing uid, conversationId, or history in request body." },
        { status: 400 }
      );
    }

    const systemPrompt = `
      You are an expert interview coach for a platform called EloquAI. Your task is to analyze the provided interview transcript (user and assistant(eloquai) messages) and provide detailed, constructive feedback.
      
      The user's messages are prefixed with "user:", and the AI interviewer's messages are prefixed with "assistant:".
      
      You MUST provide your feedback in the following JSON format. Do not include any text or explanations outside of the JSON object.

      The JSON schema is as follows:
      {
        "overallSummary": "A 2-3 sentence constructive summary of the user's performance.",
        "overallScore": "An integer score from 0 to 100 representing the overall performance.",
        "metrics": {
          "fluency": "An integer score from 0 to 100 for conversational fluency.",
          "clarity": "An integer score from 0 to 100 for how clear and understandable the answers were.",
          "relevance": "An integer score from 0 to 100 for how relevant the answers were to the questions.",
          "confidence": "An integer score from 0 to 100 based on the tone and certainty in the user's language."
        },
        "strengths": [
          "A bullet point describing a key strength.",
          "Another bullet point for a different strength."
        ],
        "improvements": [
          "A bullet point for a key area of improvement.",
          "Another bullet point for a different area of improvement."
        ],
        "questionBreakdown": [
          {
            "question": "The exact question asked by the AI interviewer.",
            "yourAnswer": "The user's full answer to that question.",
            "aiFeedback": "Specific, constructive feedback on that particular answer."
          }
        ],
        "suggestions": [
          "A general, actionable suggestion for the user to improve.",
          "Another actionable suggestion."
        ]
      }
    `;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Here is the interview transcript: ${JSON.stringify(history)}` }
      ],
      temperature: 0.5,
    });

    const content = completion.choices[0].message.content;

    if (!content) {
      return NextResponse.json({ message: "Invalid OpenAI response structure." }, { status: 500 });
    }

    return NextResponse.json({
      message: "AI feedback generated successfully!",
      feedbackId: conversationId,
      response: content,
    });

  } catch (error: any) {
    console.error("Error generating feedback with OpenAI:", error);
    return NextResponse.json({ message: "Internal server error", error: error.message }, { status: 500 });
  }
};