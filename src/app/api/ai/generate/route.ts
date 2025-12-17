import { NextRequest, NextResponse } from "next/server";

// এখানে তোমার Groq API key
const GROQ_API_KEY = process.env.GROQ_API_KEY;

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt) return NextResponse.json({ error: "Prompt is required" }, { status: 400 });

    // AI কে strict HTML-only instruct
    const finalPrompt = `
      ${prompt}
      Respond ONLY with HTML code.
      Do NOT include explanations or any text outside HTML tags.
    `;

    const res = await fetch("https://api.groq.ai/v1/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "groq-code",
        input: finalPrompt,
      }),
    });

    const data = await res.json();

    // Console log দিয়ে response পরীক্ষা করো
    console.log("AI raw response:", data);

    const aiHTML = data.output?.[0]?.content || "";

    if (!aiHTML || aiHTML.trim() === "") {
      return NextResponse.json({ aiHTML: "" });
    }

    return NextResponse.json({ aiHTML });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ aiHTML: "", error: err.message }, { status: 500 });
  }
}
