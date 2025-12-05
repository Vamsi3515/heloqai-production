import { NextResponse } from 'next/server';

// This route accepts extracted resume text + user preferences and returns
// a strict JSON (same format used by VoiceAssistant) produced by the AI.
// It does NOT persist the resume file itself. The client is expected to call
// /api/gemini/jsonresponse with the parsed preferences to create interviews
// in the existing flow (to preserve current application behavior).

export async function POST(req: Request) {
  try {
    const body: any = await req.json();
    const { text, companies: companiesPref = '', duration = 3, type = 'mixed' } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Missing resume text' }, { status: 400 });
    }

    // Build a more explicit prompt that forces extraction and sensible inference
    // It instructs the model to:
    //  - Try to compute years of experience from work history or graduation year
    //  - If no experience found, set experience to "Fresher"
    //  - Infer a reasonable job role based on objective/skills/experience (do not leave as placeholders)
    //  - Infer a practical tech stack from the listed skills and inferred role
    //  - Fill `companies` map using provided companies (set attempted:false for each)
    //  - Always return a single raw JSON object (no commentary)
    const prompt = `You are a strict data-extraction assistant for HeloqAI. Carefully analyze the resume text below and the user preferences. Follow these steps exactly:

1) Extract candidate information from the resume text (work history, titles, dates, graduation year, skills, objective). Attempt to compute years of professional experience using start/end dates or graduation year. If you can only determine approximate experience, state it (e.g. "~2 years"). If no work history or dates exist, set experience to "Fresher".

2) Determine a primary job role that best fits the resume (e.g., "Frontend Engineer", "Data Scientist", "Product Manager"). Use the resume objective, job titles, and strongest skills to infer this role. Do NOT return placeholders like "<role>"; always provide an actual role string.

3) Build a short experience summary sentence (1-2 sentences) suitable for the interview prompt (e.g., "3 years building web apps with React and Node.js"). If no experience found, a short sentence like "Fresher with relevant academic projects in X" is fine.

4) From the resume skills and inferred role, select a concise list (3-6) of core technologies/frameworks/tools that would be relevant for interview questions. Prefer specificity (e.g., "React", "TypeScript", "Postgres") and avoid generic labels where possible.

5) Convert the supplied companies preference string into a map object where each company is a key and its value is { "attempted": false }. If the preference string is empty, return an empty object and also correct the company name typo errors if have.

6) Use common sense to fill any missing fields. Never return placeholders like "<experience>" or leave arrays empty — provide best-effort inferred values. If truly nothing can be inferred for a field, use sensible defaults: role="Unknown" only if absolutely nothing can be inferred, experience="Fresher", techstack=["General programming"] as a last resort.

7) Return ONLY a single raw JSON object that exactly matches the schema below. Do not include any explanation, markdown, or extra fields. Ensure JSON is parseable.

Resume Text:
---
${text.slice(0, 20000)}
---

User Preferences:
- Preferred Companies: ${companiesPref || 'Not specified'}
- Desired Interview Duration: ${duration} minutes
- Interview Style: ${type}

JSON Schema (RETURN exactly this structure):
{
  "prompt": "You are an AI interviewer for HeloqAI. The candidate's details have been extracted from their resume. Your task is to conduct a ${duration} minute interview for the <role> position. The candidate has experience in <experience> and a tech stack including <techstack>. The interview style should be ${type}. RULES: 1) Ask exactly ONE short question per turn. 2) Start with a technical question from the tech stack. 3) Keep each question to 1-2 sentences, plain text only. 4) Cover technical, problem-solving, and scenario questions. 5) Greet the user by name and immediately start the interview. 6) Do not stop the interview; the application will enforce time limits.",
  "role": "<ROLE - inferred from resume>",
  "experience": "<experience>" (e.g., Fresher, 2 years),
  "type": "${type}",
  "companies": {},
  "techstack": [],
  "duration": "${duration} minutes"
}
`;

    // Call the project's assistant route to generate the JSON using your existing LLM pipeline.
    // Use internal relative fetch which works in Next server runtime.
    try {
      const promptPreview = prompt.length > 1000 ? prompt.slice(0, 1000) + '... [truncated]' : prompt;
      console.log('[resume/create-interview] prompt length:', prompt.length);
      console.log('[resume/create-interview] prompt preview:', promptPreview.replace(/\n/g, ' '));
    } catch (e) {
      console.warn('Could not log prompt preview', e);
    }

    // Build assistant URL using the incoming request origin when possible.
    // Using NEXT_PUBLIC_BASE_URL (a client-side var) can be undefined on server,
    // causing a fallback to localhost:3000 which triggers ECONNREFUSED on Vercel.
    const base = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_APP_URL_PROD)
      ? process.env.NEXT_PUBLIC_APP_URL_PROD
      : (req && typeof (req as any).url === 'string' ? new URL((req as any).url).origin : undefined);

    const assistantUrl = base ? new URL('/api/gemini/assistant', String(base)).toString() : '/api/gemini/assistant';
    console.log('[resume/create-interview] calling assistant at:', assistantUrl);

    const assistantRes = await fetch(assistantUrl, {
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
    // Log assistant raw reply for debugging (may be large) - only a preview
    try {
      const raw = JSON.stringify(assistantJson).slice(0, 2000);
      console.log('[resume/create-interview] assistantJson preview:', raw + (JSON.stringify(assistantJson).length > 2000 ? '... [truncated]' : ''));
    } catch (e) {
      console.warn('Could not stringify assistantJson', e);
    }
    const finalResponse: string = assistantJson.response || assistantJson.result || '';
    console.log('[resume/create-interview] assistant finalResponse length:', String(finalResponse).length);
    console.log('[resume/create-interview] assistant finalResponse preview:', String(finalResponse).slice(0, 1000).replace(/\n/g, ' ') + (String(finalResponse).length > 1000 ? '... [truncated]' : ''));

    // Extract first JSON object from the assistant response
    const match = finalResponse.match(/\{[\s\S]*\}/);
    if (!match) {
      return NextResponse.json({ error: 'No JSON found in assistant response', raw: finalResponse }, { status: 500 });
    }

    let parsed: any;
    try {
      parsed = JSON.parse(match[0]);
      try {
        console.log('[resume/create-interview] parsed JSON preview:', JSON.stringify(parsed).slice(0, 2000) + (JSON.stringify(parsed).length > 2000 ? '... [truncated]' : ''));
      } catch (e) {
        console.warn('Could not log parsed JSON preview', e);
      }
    } catch (err) {
      console.error('Failed to parse assistant JSON', err, match[0]);
      return NextResponse.json({ error: 'Failed to parse JSON from assistant', raw: match[0] }, { status: 500 });
    }

    // Improved normalization with lightweight inference from resume text
    const inferRoleFromText = (txt: string) => {
      if (!txt) return null;
      const map: { role: string; kws: string[] }[] = [
        { role: 'Frontend Engineer', kws: ['react', 'vue', 'angular', 'frontend', 'javascript', 'typescript', 'css', 'html'] },
        { role: 'Backend Engineer', kws: ['node', 'express', 'django', 'flask', 'golang', 'java', 'spring'] },
        { role: 'Fullstack Engineer', kws: ['fullstack', 'next.js', 'nextjs', 'mern', 'mevn'] },
        { role: 'Data Scientist', kws: ['data science', 'machine learning', 'pandas', 'numpy', 'tensorflow', 'pytorch'] },
        { role: 'DevOps Engineer', kws: ['docker', 'kubernetes', 'ci/cd', 'aws', 'gcp', 'azure', 'terraform'] },
        { role: 'Mobile Engineer', kws: ['react native', 'flutter', 'android', 'ios', 'swift', 'kotlin'] },
        { role: 'Product Manager', kws: ['product manager', 'roadmap', 'stakeholder', 'product management'] },
      ];
      const tl = txt.toLowerCase();
      for (const m of map) {
        for (const kw of m.kws) if (tl.includes(kw)) return m.role;
      }
      return null;
    };

    const inferTechFromText = (txt: string) => {
      if (!txt) return ['General programming'];
      const techs = ['react','typescript','javascript','node','express','next.js','python','django','flask','postgres','mysql','mongodb','docker','kubernetes','aws','gcp','azure','tensorflow','pytorch','pandas','numpy'];
      const found: string[] = [];
      const tl = txt.toLowerCase();
      for (const t of techs) {
        if (tl.includes(t)) found.push(t[0].toUpperCase() + t.slice(1));
        if (found.length >= 6) break;
      }
      return found.length ? found : ['General programming'];
    };

    // Normalize companies: prefer assistant output, else use companiesPref
    if (typeof parsed.companies === 'string' && parsed.companies.trim()) {
      const comps = parsed.companies.split(',').map((c: string) => c.trim()).filter(Boolean);
      parsed.companies = comps.reduce((acc: any, c: string) => { acc[c] = { attempted: false }; return acc; }, {});
    } else if ((!parsed.companies || typeof parsed.companies !== 'object') && companiesPref) {
      const comps = String(companiesPref).split(',').map((c: string) => c.trim()).filter(Boolean);
      parsed.companies = comps.reduce((acc: any, c: string) => { acc[c] = { attempted: false }; return acc; }, {});
    } else if (!parsed.companies || typeof parsed.companies !== 'object') {
      parsed.companies = {};
    }

    // Role inference / fallback
    if (!parsed.role || /<|role|unknown/i.test(String(parsed.role))) {
      const inferred = inferRoleFromText(text as string);
      parsed.role = inferred || 'Unknown';
      if (parsed.role === 'Unknown') console.warn('create-interview: role unknown, using fallback');
    }

    // Experience inference / fallback
    const hasExperience = parsed.experience && !/<|experience|no experience/i.test(String(parsed.experience));
    if (!hasExperience) {
      const years = (text.match(/\b(19|20)\d{2}\b/g) || []).map((y: string) => parseInt(y, 10)).filter(Boolean);
      let exp = '';
      if (years.length) {
        const now = new Date().getFullYear();
        const yr = Math.min(...years);
        const approx = Math.max(0, now - yr - 0);
        exp = approx <= 0 ? 'Fresher' : `${approx} years`;
      }
      parsed.experience = exp || 'Fresher';
    }

    // Techstack inference / fallback
    if (!Array.isArray(parsed.techstack) || parsed.techstack.length === 0 || parsed.techstack.some((t: any) => /<|tech/i.test(String(t)))) {
      parsed.techstack = inferTechFromText(text as string);
    }

    // Ensure `type`, `duration`, and `companies` fields are present and normalized
    try {
      const allowedTypes = ['technical', 'behavioral', 'mixed'];
      const requestedType = String(type || '').toLowerCase();
      const parsedType = parsed.type ? String(parsed.type).toLowerCase() : '';
      if (allowedTypes.includes(parsedType)) {
        parsed.type = parsedType;
      } else if (allowedTypes.includes(requestedType)) {
        parsed.type = requestedType;
      } else {
        parsed.type = 'mixed';
      }

      // Normalize duration: prefer parsed.duration if valid, else use request duration
      const durationFromParsed = parsed.duration ? String(parsed.duration).trim() : '';
      if (durationFromParsed && /\d+/.test(durationFromParsed)) {
        parsed.duration = durationFromParsed.includes('minute') ? durationFromParsed : `${durationFromParsed} minutes`;
      } else {
        parsed.duration = `${duration} minutes`;
      }

      // Ensure companies map exists (already attempted above) - keep as object
      if (!parsed.companies || typeof parsed.companies !== 'object') parsed.companies = {};

      // Replace placeholders inside the assistant-generated prompt (if present)
      try {
        if (parsed.prompt && typeof parsed.prompt === 'string') {
          parsed.prompt = parsed.prompt.replace(/<role>/gi, String(parsed.role || 'Unknown'))
            .replace(/<experience>/gi, String(parsed.experience || 'Fresher'))
            .replace(/<techstack>/gi, Array.isArray(parsed.techstack) ? parsed.techstack.join(', ') : String(parsed.techstack || 'General programming'))
            .replace(/<type>/gi, String(parsed.type))
            .replace(/<duration>/gi, String(parsed.duration));
        }
      } catch (e) {
        console.warn('Could not replace placeholders in parsed.prompt', e);
      }

      console.log('[resume/create-interview] final preferences:', JSON.stringify({ role: parsed.role, experience: parsed.experience, techstack: parsed.techstack.slice(0,6), companies: Object.keys(parsed.companies || {}), type: parsed.type, duration: parsed.duration }));
    } catch (e) {
      console.warn('Error during final normalization', e);
    }

    // Add metadata for the client to forward into /api/gemini/jsonresponse or use as needed
    return NextResponse.json({ preferences: parsed });
  } catch (err: any) {
    console.error('create-interview error', err);
    return NextResponse.json({ error: err?.message || 'Unknown error' }, { status: 500 });
  }
}
