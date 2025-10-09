import { NextRequest } from 'next/server';
import textToSpeech from '@google-cloud/text-to-speech';
import path from 'path';

// process.env.GOOGLE_APPLICATION_CREDENTIALS = path.join(process.cwd(), 'google-tts.json');

// const client = new textToSpeech.TextToSpeechClient();

const client = new textToSpeech.TextToSpeechClient({
  credentials: JSON.parse(process.env.GOOGLE_TTS_CREDENTIALS as string),
});

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return new Response(JSON.stringify({ error: 'Text is required' }), { status: 400 });
    }

    // Available male voices for random selection
    // const maleVoices = [
    //   { languageCode: 'en-AU', name: 'en-AU-Standard-B' },
    //   { languageCode: 'en-IN', name: 'en-IN-Standard-B' },
    //   { languageCode: 'en-GB', name: 'en-GB-Standard-B' },
    //   { languageCode: 'en-GB', name: 'en-GB-Standard-D' },
    //   { languageCode: 'en-GB', name: 'en-GB-Studio-B' },
    //   { languageCode: 'en-US', name: 'en-US-Standard-A' },
    //   { languageCode: 'en-US', name: 'en-US-Standard-B' },
    //   { languageCode: 'en-US', name: 'en-US-Standard-D' },
    // ];

    // // Randomly select a voice
    // const randomVoice = maleVoices[Math.floor(Math.random() * maleVoices.length)];

        //High Quality Voice = en-AU-Chirp3-HD-Algenib

    const [response] = await client.synthesizeSpeech({
      input: { text },
      voice: {
        languageCode: 'en-US',
        name: 'en-US-Standard-D',
        ssmlGender: 'MALE',
      },
      audioConfig: {
        audioEncoding: 'MP3',
      },
    });

    const audioBuffer = Buffer.from(response.audioContent as Uint8Array);

    return new Response(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('[GOOGLE_TTS_ERROR]', error);
    return new Response(JSON.stringify({ error: 'Failed to generate speech' }), { status: 500 });
  }
}