// src/app/api/execute/route.ts (Updated to handle stdin)
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { code, language, stdin } = await request.json(); // Now accepts stdin

    const pistonApiUrl = 'https://emkc.org/api/v2/piston/execute';
    const pythonVersion = "3.10.0"; 

    const response = await fetch(pistonApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: language,
        version: pythonVersion,
        files: [ { content: code } ],
        stdin: stdin || "", // Pass stdin to the Piston API
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({ error: errorData.message || 'Failed to execute code' }, { status: response.status });
    }

    const data = await response.json();
    const output = data.run.stdout || data.run.stderr;

    return NextResponse.json({ output });

  } catch (error) {
    return NextResponse.json({ error: 'An internal server error occurred' }, { status: 500 });
  }
}