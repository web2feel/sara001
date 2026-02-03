import { NextResponse } from "next/server";
import { CopilotClient } from "@github/copilot-sdk";
import type { ChatMessage } from "@/types/chat";

interface ChatRequest {
  conversationId: string;
  messages: ChatMessage[];
  model: string;
}

export async function POST(request: Request) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, model } = body;

    // Create a streaming response
    const encoder = new TextEncoder();
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();

    // Start the streaming in the background
    (async () => {
      let client: CopilotClient | null = null;

      try {
        client = new CopilotClient();

        const session = await client.createSession({
          model: model,
          streaming: true,
          systemMessage: {
            content: `You are SARA (Smart AI Response Assistant), a helpful, knowledgeable, and friendly AI assistant. 
You provide clear, accurate, and well-structured responses. 
When writing code, always include helpful comments.
Use markdown formatting to structure your responses when appropriate.
Be concise but thorough.`,
          },
        });

        // Build conversation context from history
        const conversationContext = messages
          .slice(0, -1)
          .map(
            (msg) =>
              `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`,
          )
          .join("\n\n");

        // Get the latest user message
        const latestMessage = messages[messages.length - 1];

        // Create the full prompt with context
        const fullPrompt = conversationContext
          ? `Previous conversation:\n${conversationContext}\n\nUser: ${latestMessage.content}`
          : latestMessage.content;

        // Set up event handlers for streaming
        session.on(
          "assistant.message_delta",
          async (event: { data: { deltaContent: string } }) => {
            const delta = event.data.deltaContent;
            if (delta) {
              await writer.write(
                encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`),
              );
            }
          },
        );

        session.on(
          "session.error",
          async (event: { data: { message: string } }) => {
            await writer.write(
              encoder.encode(
                `data: ${JSON.stringify({ error: event.data.message })}\n\n`,
              ),
            );
          },
        );

        // Send the message and wait for completion
        await session.sendAndWait({
          prompt: fullPrompt,
        });

        // Signal completion
        await writer.write(encoder.encode("data: [DONE]\n\n"));
      } catch (error) {
        console.error("Chat streaming error:", error);
        await writer.write(
          encoder.encode(
            `data: ${JSON.stringify({ error: "Failed to generate response" })}\n\n`,
          ),
        );
      } finally {
        if (client) {
          await client.stop();
        }
        await writer.close();
      }
    })();

    return new NextResponse(stream.readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 },
    );
  }
}
