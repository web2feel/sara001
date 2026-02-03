import { NextResponse } from "next/server";
import { db, messages } from "@/lib/db";
import { eq, asc } from "drizzle-orm";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET messages for a conversation
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    const conversationMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));

    return NextResponse.json(conversationMessages);
  } catch (error) {
    console.error("Failed to get messages:", error);
    return NextResponse.json(
      { error: "Failed to get messages" },
      { status: 500 },
    );
  }
}
