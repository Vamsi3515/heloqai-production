import { NextResponse } from 'next/server';

// This route accepts extracted resume text + user preferences and returns
// a strict JSON (same format used by VoiceAssistant) produced by the AI.
// It does NOT persist the resume file itself. The client is expected to call
// /api/gemini/jsonresponse with the parsed preferences to create interviews
// in the existing flow (to preserve current application behavior).

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, companies = '', duration = 3, type = 'mixed' } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Missing resume text' }, { status: 400 });
    }

    // Build a strict prompt that explicitly tells the AI to extract info from the resume
    const prompt = `Your task is to act as a hiring assistant.
First, carefully analyze the following resume text.
Second, based on your analysis, extract the candidate's primary job role, a brief summary of their experience, and a list of their key technical skills.
Third, use this extracted information to populate the JSON object below.

**Resume Text:**
---
${text.slice(0, 20000)}
---

**User Preferences:**
- Preferred Companies: ${companies || 'Not specified'}
- Desired Interview Duration: ${duration} minutes
- Interview Style: ${type}

**Instructions:**
Respond ONLY with a single, raw JSON object in the exact format specified below. Do not include any explanatory text, markdown formatting, or anything other than the JSON.

**JSON Format:**
{
  "prompt": "You are an AI interviewer for HeloqAI. The candidate's details have been extracted from their resume. Your task is to conduct a <duration> minute interview for the <role> position. The candidate has experience in <experience> and a tech stack including <techstack>. The interview style should be <type>. RULES: 1) Ask exactly ONE short question per turn. 2) Start with a technical question from the tech stack. 3) Keep each question to 1-2 sentences, plain text only. 4) Cover technical, problem-solving, and scenario questions. 5) Greet the user by name and immediately start the interview. 6) Do not stop the interview; the application will enforce time limits.",
  "role": "<EXTRACTED ROLE>",
  "experience": "<EXTRACTED EXPERIENCE SUMMARY>",
  "type": "${type}",
  "companies": { /* Create a map where each company from the user's preferences is a key, e.g., { "Google": { "attempted": false }, "Meta": { "attempted": false } } */ },
  "techstack": ["<EXTRACTED TECH 1>", "<EXTRACTED TECH 2>", "..."],
  "duration": "${duration} minutes"
}
`;

    // Call the project's assistant route to generate the JSON using your existing LLM pipeline.
    // Use internal relative fetch which works in Next server runtime.
    const assistantRes = await fetch(new URL('/api/gemini/assistant', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000').toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ history: [{ role: 'user', parts: [{ text: prompt }] }] }),
    });

    if (!assistantRes.ok) {
      const txt = await assistantRes.text();
      console.error('Assistant failed', txt);
      return NextResponse.json({ error: 'AI assistant error' }, { status: 500 });
    }

    const assistantJson = await assistantRes.json();
    const finalResponse: string = assistantJson.response || assistantJson.result || '';

    // Extract first JSON object from the assistant response
    const match = finalResponse.match(/\{[\s\S]*\}/);
    if (!match) {
      return NextResponse.json({ error: 'No JSON found in assistant response', raw: finalResponse }, { status: 500 });
    }

    let parsed: any;
    try {
      parsed = JSON.parse(match[0]);
    } catch (err) {
      console.error('Failed to parse assistant JSON', err, match[0]);
      return NextResponse.json({ error: 'Failed to parse JSON from assistant', raw: match[0] }, { status: 500 });
    }

    // Add metadata for the client to forward into /api/gemini/jsonresponse or use as needed
    return NextResponse.json({ preferences: parsed });
  } catch (err: any) {
    console.error('create-interview error', err);
    return NextResponse.json({ error: err?.message || 'Unknown error' }, { status: 500 });
  }
}
