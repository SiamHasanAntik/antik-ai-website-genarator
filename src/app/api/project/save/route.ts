import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { projects } from "@/lib/schema";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, ai_html } = body;

    if (!prompt || !ai_html) {
      return NextResponse.json(
        { error: "Prompt and AI HTML are required" },
        { status: 400 }
      );
    }

    // Drizzle v2 insert
    const [project] = await db.insert(projects).values({
      prompt,
      ai_html,
    }).returning();

    return NextResponse.json({ success: true, project });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
