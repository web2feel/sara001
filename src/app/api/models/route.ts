import { NextResponse } from "next/server";

// GET available models
// Note: The Copilot SDK may expose getModels() in the future.
// For now, we return a curated list of commonly available models.
export async function GET() {
  try {
    // Return available Copilot models
    const availableModels = [
      { id: "gpt-4.1", name: "GPT-4.1", description: "Most capable model" },
      { id: "gpt-4o", name: "GPT-4o", description: "Fast and capable" },
      {
        id: "gpt-4o-mini",
        name: "GPT-4o Mini",
        description: "Efficient and fast",
      },
      {
        id: "claude-3.5-sonnet",
        name: "Claude 3.5 Sonnet",
        description: "Balanced performance",
      },
      {
        id: "claude-sonnet-4",
        name: "Claude Sonnet 4",
        description: "Latest Claude model",
      },
      { id: "o3-mini", name: "o3-mini", description: "Reasoning model" },
    ];

    return NextResponse.json(availableModels);
  } catch (error) {
    console.error("Failed to get models:", error);

    // Return fallback models
    const fallbackModels = [
      { id: "gpt-4.1", name: "GPT-4.1", description: "Most capable model" },
      { id: "gpt-4o", name: "GPT-4o", description: "Fast and capable" },
    ];

    return NextResponse.json(fallbackModels);
  }
}
