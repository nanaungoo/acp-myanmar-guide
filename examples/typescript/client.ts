/**
 * ACP Client - TypeScript ဥပမာ
 * 
 * ဤ client သည် ACP agent ကို subprocess အဖြစ် run ပြီး
 * user input ဖတ်ကာ prompt ပို့ပေးပါသည်။
 * 
 * Run ရန်: npx tsx client.ts
 */

import { ClientSideConnection } from "@agentclientprotocol/sdk";
import { spawn } from "child_process";
import * as readline from "readline";

// Agent subprocess ဖန်တီးခြင်း
const agentProcess = spawn("npx", ["tsx", "agent.ts"], {
  stdio: ["pipe", "pipe", "pipe"],
  cwd: __dirname,
});

// Agent stderr ကို ပြသခြင်း (debug logs)
agentProcess.stderr?.on("data", (data) => {
  console.error(`[Agent stderr] ${data.toString().trim()}`);
});

// Client connection ဖန်တီးခြင်း
const client = new ClientSideConnection({
  process: agentProcess,

  // Client capabilities
  capabilities: {
    fs: { readTextFile: true, writeTextFile: true },
    terminal: true,
  },

  // Client info
  clientInfo: {
    name: "my-acp-client",
    title: "My ACP Client",
    version: "1.0.0",
  },

  /**
   * Session Update - Agent မှ update များ လက်ခံခြင်း
   */
  sessionUpdate: (params) => {
    const update = params.update;

    switch (update.sessionUpdate) {
      case "agent_message_chunk":
        // Agent message ပြသခြင်း
        process.stdout.write(update.content?.text ?? "");
        break;

      case "user_message_chunk":
        // User message (history replay)
        console.log(`\n[History] User: ${update.content?.text ?? ""}`);
        break;

      case "tool_call":
        // Tool call ပြသခြင်း
        console.error(`\n[Tool] ${update.title} (${update.kind})`);
        break;

      case "tool_call_update":
        // Tool call status update
        if (update.status === "in_progress") {
          console.error(`[Tool] Running...`);
        } else if (update.status === "completed") {
          console.error(`[Tool] Completed`);
        } else if (update.status === "failed") {
          console.error(`[Tool] Failed`);
        }
        break;

      case "plan":
        // Agent plan ပြသခြင်း
        console.error("\n[Plan]:");
        update.entries?.forEach((entry) => {
          console.error(`  ${entry.priority === "high" ? "🔴" : "🟡"} ${entry.content}`);
        });
        break;
    }
  },

  /**
   * Permission Request - Agent မှ permission တောင်းခြင်း
   */
  sessionRequestPermission: async (params) => {
    console.error(`\n[Permission] Requested for: ${params.toolCall.toolCallId}`);
    console.error("[Permission] Options:");
    params.options.forEach((opt) => {
      console.error(`  - ${opt.name} (${opt.kind})`);
    });

    // Auto-allow for demo purposes
    return {
      outcome: {
        outcome: "selected" as const,
        optionId: "allow-once",
      },
    };
  },
});

// Main function
async function main() {
  console.log("=== ACP Client ===\n");

  // 1. Initialize
  console.log("[Client] Connecting to agent...");
  const initResult = await client.initialize();

  console.log(`[Client] Connected to: ${initResult.agentInfo?.title ?? "Unknown"}`);
  console.log(`[Client] Version: ${initResult.agentInfo?.version ?? "Unknown"}`);
  console.log(`[Client] Protocol version: ${initResult.protocolVersion}`);
  console.log(`[Client] Load session: ${initResult.agentCapabilities.loadSession ? "Yes" : "No"}`);

  // 2. Session ဖန်တီးခြင်း
  console.log("\n[Client] Creating session...");
  const session = await client.sessionNew({
    cwd: process.cwd(),
    mcpServers: [],
  });
  console.log(`[Client] Session ID: ${session.sessionId}`);

  // 3. User input loop
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = () => {
    rl.question("\n\nYou: ", async (input) => {
      const trimmed = input.trim();

      // Exit command
      if (trimmed.toLowerCase() === "exit" || trimmed.toLowerCase() === "quit") {
        console.log("\n[Client] Goodbye!");
        rl.close();
        agentProcess.kill();
        return;
      }

      // Prompt ပို့ခြင်း
      console.log("\nAgent: ");
      const result = await client.sessionPrompt({
        sessionId: session.sessionId,
        prompt: [
          {
            type: "text" as const,
            text: trimmed,
          },
        ],
      });

      console.log(`\n[Stop reason: ${result.stopReason}]`);
      ask();
    });
  };

  console.log("\n[Client] Ready! Type your message (or 'exit' to quit):\n");
  ask();
}

// Error handling
main().catch((error) => {
  console.error("[Client] Fatal error:", error);
  agentProcess.kill();
  process.exit(1);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n[Client] Shutting down...");
  agentProcess.kill();
  process.exit(0);
});
