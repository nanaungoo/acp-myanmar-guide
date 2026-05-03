/**
 * ACP Agent - TypeScript ဥပမာ
 * 
 * ဤ agent သည် ACP protocol ကို implement လုပ်ထားပြီး
 * user prompt များကို လက်ခံကာ response ပြန်ပေးပါသည်။
 * 
 * Run ရန်: npx tsx agent.ts
 */

import { AgentSideConnection } from "@agentclientprotocol/sdk";

// Session များ သိမ်းဆည်းရန်
const sessions = new Map<string, { history: unknown[]; createdAt: number }>();

// Agent connection ဖန်တီးခြင်း
const agent = new AgentSideConnection({
  /**
   * Initialize - Client ချိတ်ဆက်သောအခါ ခေါ်ပါသည်
   */
  initialize: async (params) => {
    console.error(`[Agent] Client connected: ${params.clientInfo?.title ?? "unknown"}`);

    return {
      protocolVersion: 1,
      agentCapabilities: {
        // Session load ပံ့ပိုးကြောင်း
        loadSession: true,
        // Prompt content types
        promptCapabilities: {
          image: false,
          audio: false,
          embeddedContext: true,
        },
      },
      agentInfo: {
        name: "my-acp-agent",
        title: "My ACP Agent",
        version: "1.0.0",
      },
      authMethods: [],
    };
  },

  /**
   * Session New - Session အသစ် ဖန်တီးခြင်း
   */
  sessionNew: async (params) => {
    const sessionId = `sess_${Date.now()}`;
    sessions.set(sessionId, {
      history: [],
      createdAt: Date.now(),
    });

    console.error(`[Agent] New session: ${sessionId}`);
    console.error(`[Agent] Working directory: ${params.cwd}`);
    console.error(`[Agent] MCP servers: ${params.mcpServers?.length ?? 0}`);

    return { sessionId };
  },

  /**
   * Session Load - Session ပြန်ဖွင့်ခြင်း
   */
  sessionLoad: async (params) => {
    const session = sessions.get(params.sessionId);
    if (!session) {
      throw new Error(`Session not found: ${params.sessionId}`);
    }

    console.error(`[Agent] Loading session: ${params.sessionId}`);

    // History replay
    for (const entry of session.history) {
      agent.sendUpdate({
        sessionId: params.sessionId,
        update: entry as any,
      });
    }

    return null;
  },

  /**
   * Session Prompt - User prompt ကိုင်တွယ်ခြင်း
   */
  sessionPrompt: async (params) => {
    const sessionId = params.sessionId;
    console.error(`[Agent] Prompt received for session: ${sessionId}`);

    // User message ဖတ်ခြင်း
    const userText = params.prompt
      .filter((p: any) => p.type === "text")
      .map((p: any) => p.text)
      .join("\n");

    console.error(`[Agent] User message: ${userText}`);

    // Embedded resources ဖတ်ခြင်း
    const resources = params.prompt
      .filter((p: any) => p.type === "resource")
      .map((p: any) => ({
        uri: p.resource?.uri,
        text: p.resource?.text,
      }));

    if (resources.length > 0) {
      console.error(`[Agent] Embedded resources: ${resources.length}`);
    }

    // Session history သိမ်းခြင်း
    const session = sessions.get(sessionId);
    if (session) {
      session.history.push({
        sessionUpdate: "user_message_chunk",
        content: { type: "text", text: userText },
      });
    }

    // Plan ပို့ခြင်း
    agent.sendUpdate({
      sessionId,
      update: {
        sessionUpdate: "plan",
        entries: [
          {
            content: "Process user input",
            priority: "high",
            status: "in_progress",
          },
          {
            content: "Generate response",
            priority: "medium",
            status: "pending",
          },
        ],
      },
    });

    // Agent response ပို့ခြင်း
    const responseText = `Hello! You said: "${userText}". I'm a TypeScript ACP agent running on ACP protocol v0.4.6.`;

    agent.sendUpdate({
      sessionId,
      update: {
        sessionUpdate: "agent_message_chunk",
        content: {
          type: "text",
          text: responseText,
        },
      },
    });

    // Session history တွင် response သိမ်းခြင်း
    if (session) {
      session.history.push({
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: responseText },
      });
    }

    // Turn ပြီးဆုံးကြောင်း
    return {
      stopReason: "end_turn",
    };
  },

  /**
   * Session Close - Session ပိတ်ခြင်း
   */
  sessionClose: async (params) => {
    sessions.delete(params.sessionId);
    console.error(`[Agent] Session closed: ${params.sessionId}`);
    return {};
  },
});

console.error("[Agent] ACP Agent started. Waiting for connections...");
