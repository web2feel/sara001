import { NextResponse } from "next/server";
import { CopilotClient } from "@github/copilot-sdk";

export interface UserInfo {
  isAuthenticated: boolean;
  login?: string;
  avatarUrl?: string;
  host?: string;
}

// GET user info from Copilot CLI
export async function GET() {
  let client: CopilotClient | null = null;

  try {
    client = new CopilotClient();

    // Start the client first to establish connection
    await client.start();

    const authStatus = await client.getAuthStatus();

    const userInfo: UserInfo = {
      isAuthenticated: authStatus.isAuthenticated,
      login: authStatus.login,
      avatarUrl: authStatus.login
        ? `https://github.com/${authStatus.login}.png`
        : undefined,
      host: authStatus.host,
    };

    await client.stop();
    return NextResponse.json(userInfo);
  } catch (error) {
    console.error("Failed to get user info:", error);

    if (client) {
      await client.stop().catch(() => {});
    }

    return NextResponse.json({
      isAuthenticated: false,
    } as UserInfo);
  }
}
