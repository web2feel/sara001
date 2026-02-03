import { NextResponse } from "next/server";
import { db, conversations } from "@/lib/db";
import { desc } from "drizzle-orm";

// GET all conversations
export async function GET() {
  try {
    const allConversations = await db
      .select()
      .from(conversations)
      .orderBy(desc(conversations.updatedAt));

    return NextResponse.json(allConversations);
  } catch (error) {
    console.error("Failed to get conversations:", error);
    return NextResponse.json(
      { error: "Failed to get conversations" },
      { status: 500 },
    );
  }
}

// POST create new conversation
export async function POST(request: Request) {
  try {
    const body = await request.json();

    await db.insert(conversations).values({
      id: body.id,
      title: body.title,
      model: body.model,
      createdAt: new Date(body.createdAt),
      updatedAt: new Date(body.updatedAt),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to create conversation:", error);
    return NextResponse.json(
      { error: "Failed to create conversation" },
      { status: 500 },
    );
  }
}
