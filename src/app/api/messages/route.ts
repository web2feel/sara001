import { NextResponse } from "next/server";
import { db, messages } from "@/lib/db";

// POST create new message
export async function POST(request: Request) {
  try {
    const body = await request.json();

    await db.insert(messages).values({
      id: body.id,
      conversationId: body.conversationId,
      role: body.role,
      content: body.content,
      createdAt: new Date(body.createdAt),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to create message:", error);
    return NextResponse.json(
      { error: "Failed to create message" },
      { status: 500 },
    );
  }
}
