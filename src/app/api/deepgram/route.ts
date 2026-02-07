import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const deepgramApiKey = process.env.DEEPGRAM_API_KEY;
    if (!deepgramApiKey) {
      return NextResponse.json({ error: 'Deepgram API key missing' }, { status: 500 });
    }

    // In a production app, we would use the SDK to generate an ephemeral key:
    // const { result } = await deepgram.manage.createProjectKey(projectId, { ... });
    // But since we only have an API Key (and no Project ID), we cannot generate child keys.
    // For this demonstration, we return the provided key.
    // WARN: This exposes the key to the client.

    return NextResponse.json({ key: deepgramApiKey });

  } catch (error) {
    console.error('Deepgram Key Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
