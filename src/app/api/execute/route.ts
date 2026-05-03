// src/app/api/execute/route.ts
import { createServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code, language, version, stdin } = await request.json();

  if (!code || !language || !version) {
    return NextResponse.json(
      { error: "Missing code, language, or version" },
      { status: 400 }
    );
  }

  try {
    const pistonApiUrl = "https://emkc.org/api/v2/piston/execute";
    
    const response = await fetch(pistonApiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        language: language,
        version: version,
        files: [
          {
            content: code,
          },
        ],
        stdin: stdin || "",
        compile_timeout: 10000,
        run_timeout: 3000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        `Piston API error: ${response.status} ${errorData.message || ""}`
      );
    }

    const data = await response.json();
    
    // The Piston API returns 'run' or 'compile'
    // We'll return the 'run' object, which contains stdout and stderr
    return NextResponse.json(data.run);

  } catch (error: unknown) {
    console.error("Code execution error:", error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      { error: "Failed to execute code", details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}