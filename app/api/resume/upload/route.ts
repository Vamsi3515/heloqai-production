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
    let debugMeta: any = { filename, mime, byteLength: buffer.length, method: 'unknown', extractedLength: 0, fallback: false };

      try {
      if (mime.includes('pdf') || filename.toLowerCase().endsWith('.pdf')) {
        const pdf = await import('pdf-parse');
        // pdf-parse has different export shapes depending on ESM/CJS interop and version.
        // Try common callable shapes: module function, module.default function, module.parse, module.default.parse
        const invokePdfParse = async () => {
          try {
            if (typeof (pdf as any) === 'function') return await (pdf as any)(buffer);
            if (typeof (pdf as any).default === 'function') return await (pdf as any).default(buffer);
            if (typeof (pdf as any).parse === 'function') return await (pdf as any).parse(buffer);
            if (pdf && (pdf as any).default && typeof (pdf as any).default.parse === 'function') return await (pdf as any).default.parse(buffer);
            // no known callable export found
            throw new Error('No callable export found on pdf-parse module');
          } catch (e) {
            // rethrow for outer catch to handle fallback
            (e as any).moduleKeys = Object.keys(pdf || {});
            throw e;
          }
        };

        const data = await invokePdfParse();
        text = data?.text || '';
        debugMeta.method = 'pdf-parse';
        debugMeta.extractedLength = String(text || '').length;
      } else if (
        mime.includes('officedocument.wordprocessingml.document') ||
        filename.toLowerCase().endsWith('.docx')
      ) {
        const mammoth = await import('mammoth');
        const res = await mammoth.extractRawText({ buffer });
        text = res.value || '';
        debugMeta.method = 'mammoth';
        debugMeta.extractedLength = String(text || '').length;
      } else {
        // fallback: try to decode as utf-8 text
        text = buffer.toString('utf8');
        debugMeta.method = 'utf8-fallback';
        debugMeta.extractedLength = String(text || '').length;
      }
    } catch (err) {
      console.error('Extraction error:', err);
      // fallback to raw buffer string
      text = buffer.toString('utf8');
      debugMeta.fallback = true;
      debugMeta.method = 'utf8-fallback-error';
      debugMeta.extractedLength = String(text || '').length;
    }

    // Trim and reduce excessive whitespace
    text = text.replace(/\s{2,}/g, ' ').trim();
    debugMeta.extractedLength = String(text || '').length;
    debugMeta.preview = String(text || '').slice(0, 1000);

    // Server-side debug log for quick inspection in dev logs
    console.log('[resume/upload] debug:', JSON.stringify(debugMeta));
    console.log('[resume/upload] preview:', debugMeta.preview.replace(/\n/g, ' '));

    return NextResponse.json({ text, debug: debugMeta });
  } catch (err: any) {
    console.error('Resume upload error', err);
    return NextResponse.json({ error: err?.message || 'Unknown error' }, { status: 500 });
  }
}
