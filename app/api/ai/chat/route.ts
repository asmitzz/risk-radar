import { NextRequest, NextResponse } from 'next/server';
import { aiService } from '@/lib/ai-service';
import { buildChatSystemPrompt } from '@/lib/prompts';
import { County } from '@/lib/types';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, context, history } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Load counties data for context
    const countiesPath = path.join(process.cwd(), 'data', 'counties.json');
    const countiesData: County[] = JSON.parse(fs.readFileSync(countiesPath, 'utf-8'));

    // Build system prompt with context
    const systemPrompt = buildChatSystemPrompt(
      context?.county,
      context?.riskScore,
      countiesData
    );

    // If we have history, use conversation mode
    if (history && Array.isArray(history) && history.length > 0) {
      const messages = [
        { role: 'system' as const, content: systemPrompt },
        ...history,
        { role: 'user' as const, content: message }
      ];

      const response = await aiService.callWithHistory(messages);

      return NextResponse.json({
        response,
        timestamp: new Date().toISOString()
      });
    }

    // Simple single-turn conversation
    const response = await aiService.call(message, systemPrompt);

    return NextResponse.json({
      response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}

// Streaming endpoint
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const message = searchParams.get('message');
    const county = searchParams.get('county');

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Load counties data
    const countiesPath = path.join(process.cwd(), 'data', 'counties.json');
    const countiesData: County[] = JSON.parse(fs.readFileSync(countiesPath, 'utf-8'));

    const systemPrompt = buildChatSystemPrompt(
      county || undefined,
      undefined,
      countiesData
    );

    // Create streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of aiService.stream(message, systemPrompt)) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: chunk })}\n\n`));
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      }
    });
  } catch (error) {
    console.error('Streaming chat error:', error);
    return NextResponse.json(
      { error: 'Failed to stream chat' },
      { status: 500 }
    );
  }
}

