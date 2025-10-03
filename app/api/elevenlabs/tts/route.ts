import axios from 'axios';
import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  const { text } = await req.json();
  const voiceId = '56AoDkrOh6qfVPDXZ7Pt';

  try {
    const res = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        text,
        model_id: 'eleven_flash_v2_5',
        voice_settings: {
          stability: 0.7,
          similarity_boost: 0.7,
        },
      },
      {
        responseType: 'arraybuffer',
        headers: {
          'xi-api-key': process.env.ELEVENLABS_API_KEY!,
          'Content-Type': 'application/json',
        },
      }
    );

    return new Response(res.data, {
      headers: {
        'Content-Type': 'audio/mpeg',
      },
    });
  } catch (error: any) {
    console.error('ElevenLabs API Error:', error?.response?.data || error);
    return new Response(JSON.stringify({ error: 'Failed to fetch audio' }), {
      status: 500,
    });
  }
}