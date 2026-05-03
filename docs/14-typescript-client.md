# ၁၄။ TypeScript Client ရေးခြင်း

## Client ဆိုတာဘာလဲ

Client ဆိုတာ User နှင့် Agent ကြား interface ပေးသော program ဖြစ်ပါသည်။ Client သည်-

- Agent ကို subprocess အဖြစ် spawn သည်
- User interaction ကို ကိုင်တွယ်သည်
- File system နှင့် terminal ကို စီမံခန့်ခွဲသည်

## Basic Client

### 1. Project Setup

```bash
mkdir my-acp-client && cd my-acp-client
npm init -y
npm install @agentclientprotocol/sdk
npm install -D typescript @types/node tsx
npx tsc --init
```

### 2. Client Code (client.ts)

```typescript
import { ClientSideConnection } from "@agentclientprotocol/sdk";
import { spawn } from "child_process";
import * as readline from "readline";

// Agent subprocess ဖန်တီးခြင်း
const agentProcess = spawn("npx", ["tsx", "../my-acp-agent/agent.ts"], {
  stdio: ["pipe", "pipe", "pipe"],
});

// Client connection ဖန်တီးခြင်း
const client = new ClientSideConnection({
  process: agentProcess,
  capabilities: {
    fs: { readTextFile: true, writeTextFile: true },
    terminal: true,
  },
  clientInfo: {
    name: "my-client",
    title: "My ACP Client",
    version: "1.0.0",
  },

  // Agent မှ session update ကိုင်တွယ်ခြင်း
  sessionUpdate: (params) => {
    const update = params.update;
    switch (update.sessionUpdate) {
      case "agent_message_chunk":
        process.stdout.write(update.content.text || "");
        break;
      case "tool_call":
        console.error(`\n[Tool: ${update.title}]`);
        break;
      case "tool_call_update":
        if (update.status === "completed") {
          console.error(`[Tool completed]`);
        }
        break;
      case "plan":
        console.error("\n[Plan]:");
        update.entries?.forEach((e) => console.error(`  - ${e.content}`));
        break;
    }
  },

  // Permission request ကိုင်တွယ်ခြင်း
  sessionRequestPermission: async (params) => {
    console.error(`\nPermission requested: ${params.toolCall.toolCallId}`);
    // Auto-allow for demo
    return {
      outcome: { outcome: "selected", optionId: "allow-once" },
    };
  },
});

// Main function
async function main() {
  // 1. Initialize
  const initResult = await client.initialize();
  console.log("Connected to:", initResult.agentInfo?.title);
  console.log("Capabilities:", initResult.agentCapabilities);

  // 2. Session ဖန်တီးခြင်း
  const session = await client.sessionNew({
    cwd: process.cwd(),
    mcpServers: [],
  });
  console.log("Session:", session.sessionId);

  // 3. User input ဖတ်ခြင်း
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = () => {
    rl.question("\nYou: ", async (input) => {
      if (input.toLowerCase() === "exit") {
        rl.close();
        agentProcess.kill();
        return;
      }

      // 4. Prompt ပို့ခြင်း
      const result = await client.sessionPrompt({
        sessionId: session.sessionId,
        prompt: [{ type: "text", text: input }],
      });

      console.log(`\n[Stop: ${result.stopReason}]`);
      ask();
    });
  };

  ask();
}

main().catch(console.error);
```

### 3. Run ခြင်း

```bash
npx tsx client.ts
```

## File System Access ပါဝင်သော Client

```typescript
import { ClientSideConnection } from "@agentclientprotocol/sdk";
import * as fs from "fs/promises";

const client = new ClientSideConnection({
  process: agentProcess,
  capabilities: {
    fs: { readTextFile: true, writeTextFile: true },
    terminal: false,
  },
  clientInfo: { name: "fs-client", title: "FS Client", version: "1.0.0" },

  // Agent မှ ဖိုင်ဖတ်ရန် တောင်းဆိုခြင်း
  fsReadTextFile: async (params) => {
    try {
      const content = await fs.readFile(params.path, "utf-8");
      return { content };
    } catch (error) {
      throw { code: -32000, message: `File not found: ${params.path}` };
    }
  },

  // Agent မှ ဖိုင်ရေးရန် တောင်းဆိုခြင်း
  fsWriteTextFile: async (params) => {
    await fs.writeFile(params.path, params.content, "utf-8");
    return {};
  },

  sessionUpdate: (params) => { /* ... */ },
  sessionRequestPermission: async (params) => { /* ... */ },
});
```

## Terminal Support ပါဝင်သော Client

```typescript
import { ClientSideConnection } from "@agentclientprotocol/sdk";
import { spawn, ChildProcess } from "child_process";

const terminals = new Map<string, ChildProcess>();

const client = new ClientSideConnection({
  process: agentProcess,
  capabilities: {
    fs: { readTextFile: true, writeTextFile: true },
    terminal: true,
  },
  clientInfo: { name: "term-client", title: "Terminal Client", version: "1.0.0" },

  // Terminal ဖန်တီးခြင်း
  terminalCreate: async (params) => {
    const terminalId = `term_${Date.now()}`;
    const proc = spawn(params.command, params.args || [], {
      cwd: params.cwd,
      stdio: ["pipe", "pipe", "pipe"],
    });
    terminals.set(terminalId, proc);
    return { terminalId };
  },

  // Terminal output ယူခြင်း
  terminalOutput: async (params) => {
    const proc = terminals.get(params.terminalId);
    if (!proc) throw { code: -32000, message: "Terminal not found" };

    return new Promise((resolve) => {
      let output = "";
      proc.stdout?.on("data", (data) => { output += data.toString(); });
      proc.on("exit", (code) => {
        resolve({ output, exitCode: code ?? 0 });
      });
    });
  },

  // Terminal လွှတ်ခြင်း
  terminalRelease: async (params) => {
    const proc = terminals.get(params.terminalId);
    proc?.kill();
    terminals.delete(params.terminalId);
    return {};
  },

  sessionUpdate: (params) => { /* ... */ },
  sessionRequestPermission: async (params) => { /* ... */ },
});
```

## Session Load ပံ့ပိုးသော Client

```typescript
// Initialize response တွင် loadSession capability စစ်ဆေးခြင်း
const initResult = await client.initialize();

if (initResult.agentCapabilities.loadSession) {
  // Session ပြန်ဖွင့်ခြင်း
  await client.sessionLoad({
    sessionId: "sess_old_session_id",
    cwd: process.cwd(),
    mcpServers: [],
  });

  // History replay ကို sessionUpdate handler မှတဆင့် လက်ခံပါ
}
```

## Error Handling

```typescript
try {
  const result = await client.sessionPrompt({
    sessionId: session.sessionId,
    prompt: [{ type: "text", text: "Hello" }],
  });
} catch (error: any) {
  if (error.code === -32601) {
    console.error("Method not found");
  } else if (error.code === -32602) {
    console.error("Invalid params:", error.message);
  } else {
    console.error("Error:", error.message);
  }
}
```

## Cancellation

```typescript
// Prompt ပို့ပြီးနောက် cancel လုပ်ခြင်း
const promptPromise = client.sessionPrompt({
  sessionId: session.sessionId,
  prompt: [{ type: "text", text: "Long running task..." }],
});

// Cancel လုပ်ခြင်း
setTimeout(() => {
  client.sendNotification("session/cancel", {
    sessionId: session.sessionId,
  });
}, 5000);

const result = await promptPromise;
console.log(result.stopReason); // "cancelled"
```

## နောက်တစ်ဆင့်

- [Python Agent ရေးခြင်း](15-python-agent.md) ကို ဆက်လေ့လာပါ
