import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { projects } from "@/lib/schema";

export async function POST(req: NextRequest) {
  try {
    // 🔐 Clerk auth
    const { userId } = auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 📦 Request body
    const body = await req.json();
    const { name, layoutJson } = body;

    if (!name || !layoutJson) {
      return NextResponse.json(
        { error: "Missing name or layoutJson" },
        { status: 400 }
      );
    }

    // 💾 Save project
    const result = await db
      .insert(projects)
      .values({
        userId,
        name,
        layoutJson,
      })
      .returning();

    return NextResponse.json({
      success: true,
      project: result[0],
    });

  } catch (error) {
    console.error("SAVE PROJECT ERROR:", error);
    return NextResponse.json(
      { error: "Failed to save project" },
      { status: 500 }
    );
  }
}
