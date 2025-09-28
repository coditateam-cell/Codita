// src/app/api/execute/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { code, language } = await request.json();

    // The Piston API endpoint
    const pistonApiUrl = 'https://emkc.org/api/v2/piston/execute';

    // We only support python for now, let's find the latest version
    // In a real app, you might fetch this list dynamically
    const pythonVersion = "3.10.0"; 

    const response = await fetch(pistonApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        language: language,
        version: pythonVersion,
        files: [
          {
            content: code,
          },
        ],
      }),
    });

    if (!response.ok) {
      // If Piston API returns an error, forward it
      const errorData = await response.json();
      return NextResponse.json({ error: errorData.message || 'Failed to execute code' }, { status: response.status });
    }

    const data = await response.json();

    // Piston returns run and compile stages. We are interested in the run output.
    const output = data.run.stdout || data.run.stderr;

    return NextResponse.json({ output });

  } catch (error) {
    return NextResponse.json({ error: 'An internal server error occurred' }, { status: 500 });
  }
}