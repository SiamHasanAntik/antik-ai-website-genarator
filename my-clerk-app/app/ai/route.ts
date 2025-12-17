import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt } = body;
    if (!prompt?.trim()) return NextResponse.json({ error: "Prompt required" }, { status: 400 });

    const response = await fetch("https://api.anthropic.com/v1/complete", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.ANTHROPIC_API_KEY}`,
      },
      body: JSON.stringify({
        model: "claude-1",
        prompt,
        max_tokens_to_sample: 500,
      }),
    });

    const data = await response.json();
    return NextResponse.json({ content: data.completion });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "AI backend failed" }, { status: 500 });
  }
}
