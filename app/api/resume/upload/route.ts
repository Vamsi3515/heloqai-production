import { NextResponse } from 'next/server';

// Note: This route relies on `pdf-parse` and `mammoth` packages for extraction.
// Install them if not present: `npm i pdf-parse mammoth`

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const filename = (file as any).name || 'resume';
    const mime = file.type || '';
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let text = '';

    try {
      if (mime.includes('pdf') || filename.toLowerCase().endsWith('.pdf')) {
        const pdf = await import('pdf-parse');
        const data = await pdf.default(buffer);
        text = data.text || '';
      } else if (
        mime.includes('officedocument.wordprocessingml.document') ||
        filename.toLowerCase().endsWith('.docx')
      ) {
        const mammoth = await import('mammoth');
        const res = await mammoth.extractRawText({ buffer });
        text = res.value || '';
      } else {
        // fallback: try to decode as utf-8 text
        text = buffer.toString('utf8');
      }
    } catch (err) {
      console.error('Extraction error:', err);
      // fallback to raw buffer string
      text = buffer.toString('utf8');
    }

    // Trim and reduce excessive whitespace
    text = text.replace(/\s{2,}/g, ' ').trim();

    return NextResponse.json({ text });
  } catch (err: any) {
    console.error('Resume upload error', err);
    return NextResponse.json({ error: err?.message || 'Unknown error' }, { status: 500 });
  }
}
