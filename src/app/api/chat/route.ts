import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { ATS_MODELS } from '@/lib/models';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || 'missing_key',
});

export async function POST(req: Request) {
  try {
    const { messages, modelId, systemPrompt } = await req.json();

    if (!process.env.GROQ_API_KEY) {
       return NextResponse.json({ error: 'GROQ_API_KEY not configured' }, { status: 500 });
    }

    // Resolve Model ID
    const selectedModel = ATS_MODELS.find((m) => m.id === modelId) || ATS_MODELS[0];
    const groqModelId = selectedModel.groqModelId;

    // Prepare Messages
    // If systemPrompt is provided, prepend it.
    // Note: The frontend might already send a system message, but we enforce the "Personality" here if passed separately.
    let apiMessages = [...messages];
    if (systemPrompt) {
        // Check if first message is system, if so replace, else prepend
        if (apiMessages.length > 0 && apiMessages[0].role === 'system') {
            apiMessages[0].content = systemPrompt;
        } else {
            apiMessages.unshift({ role: 'system', content: systemPrompt });
        }
    }

    const completion = await groq.chat.completions.create({
      messages: apiMessages,
      model: groqModelId,
      stream: true,
      temperature: modelId === 'ats-unhinged' ? 0.9 : 0.7, // Higher temp for unhinged
      max_tokens: 1024,
    });

    // Create a ReadableStream
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of completion) {
            const content = chunk.choices[0]?.delta?.content || '';
            if (content) {
              controller.enqueue(encoder.encode(content));
            }
          }
        } catch (err) {
          console.error('Stream error:', err);
          controller.error(err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
