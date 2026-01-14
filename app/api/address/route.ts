import { NextResponse } from 'next/server';
const mapscoRepository = require('../../../lib/repositories/mapscoRepository');

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');

    if (!q || !q.trim()) {
      return NextResponse.json(
        { error: "Missing query" },
        { status: 400 }
      );
    }

    console.log("Searching for address:", q);
    console.log("MAPSCO_API_KEY available:", !!process.env.MAPSCO_API_KEY);

    const apiKey = process.env.MAPSCO_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error: "Address lookup failed",
          detail: "Missing MAPSCO_API_KEY in environment"
        },
        { status: 500 }
      );
    }

    const results = await mapscoRepository.fetchMapsCo(q, apiKey);
    
    return NextResponse.json({ 
      results,
      count: results.length,
      query: q
    });

  } catch (error: any) {
    console.error("Address API Error:", error);
    return NextResponse.json(
      {
        error: "Address lookup failed",
        detail: error?.message,
        stack: error?.stack?.split('\n').slice(0, 3).join('\n'),
      },
      { status: 502 }
    );
  }
}
