import { createClient } from '@deepgram/sdk';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { text, model } = await req.json();
    const deepgramApiKey = process.env.DEEPGRAM_API_KEY;

    if (!deepgramApiKey) {
      return NextResponse.json({ error: 'Deepgram API key missing' }, { status: 500 });
    }

    const deepgram = createClient(deepgramApiKey);

    // Default to Aura Asteria (English US Female)
    const voiceModel = model || 'aura-asteria-en';

    const response = await deepgram.speak.request(
      { text },
      {
        model: voiceModel,
      }
    );

    const stream = await response.getStream();

    if (stream) {
      // Return the audio stream directly
      const headers = new Headers();
      headers.set('Content-Type', 'audio/mp3');
      return new NextResponse(stream, { headers });
    } else {
        throw new Error('No stream returned from Deepgram');
    }

  } catch (error: any) {
    console.error('TTS Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
