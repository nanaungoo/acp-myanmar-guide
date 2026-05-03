# ၁၃။ TypeScript Agent ရေးခြင်း

## Agent ဆိုတာဘာလဲ

Agent ဆိုတာ ACP protocol ကို implement လုပ်ထားသော program ဖြစ်ပြီး LLM ကို သုံး၍ ကုဒ်ကို အလိုအလျောက် ပြင်ဆင်ပေးပါသည်။ Agent သည် Client ၏ subprocess အဖြစ် run ပါသည်။

## အခြေခံ Agent ရေးခြင်း

### 1. Project Setup

```bash
mkdir my-acp-agent && cd my-acp-agent
npm init -y
npm install @agentclientprotocol/sdk
npm install -D typescript @types/node tsx
npx tsc --init
```

### 2. Basic Agent (agent.ts)

```typescript
import { AgentSideConnection } from "@agentclientprotocol/sdk";

// Agent connection ဖန်တီးခြင်း
const agent = new AgentSideConnection({
  // Initialize request ကိုင်တွယ်ခြင်း
  initialize: async (params) => {
    console.error("Client connected:", params.clientInfo?.title);

    return {
      protocolVersion: 1,
      agentCapabilities: {
        loadSession: false,
        promptCapabilities: {
          image: false,
          audio: false,
          embeddedContext: true,
        },
      },
      agentInfo: {
        name: "my-agent",
        title: "My ACP Agent",
        version: "1.0.0",
      },
    };
  },

  // Session အသစ် ဖန်တီးခြင်း
  sessionNew: async (params) => {
    const sessionId = `sess_${Date.now()}`;
    console.error("New session:", sessionId, "cwd:", params.cwd);
    return { sessionId };
  },

  // User prompt ကိုင်တွယ်ခြင်း
  sessionPrompt: async (params) => {
    console.error("Prompt received for session:", params.sessionId);

    // User message ဖတ်ခြင်း
    const userMessage = params.prompt
      .filter((p) => p.type === "text")
      .map((p) => p.text)
      .join("\n");

    console.error("User message:", userMessage);

    // Agent response ပို့ခြင်း
    agent.sendUpdate({
      sessionId: params.sessionId,
      update: {
        sessionUpdate: "agent_message_chunk",
        content: {
          type: "text",
          text: `You said: "${userMessage}"`,
        },
      },
    });

    // Turn ပြီးဆုံးကြောင်း
    return { stopReason: "end_turn" };
  },
});
```

### 3. Run ခြင်း

```bash
npx tsx agent.ts
```

### 4. Zed Editor တွင် စမ်းသပ်ခြင်း

`~/.config/zed/settings.json` တွင် ထည့်ပါ-

```json
{
  "agent": {
    "versions": {
      "My Agent": {
        "command": "npx",
        "args": ["tsx", "/path/to/agent.ts"]
      }
    }
  }
}
```

## Tool Call ပါဝင်သော Agent

```typescript
import { AgentSideConnection } from "@agentclientprotocol/sdk";
import * as fs from "fs/promises";
import * as path from "path";

const agent = new AgentSideConnection({
  initialize: async (params) => ({
    protocolVersion: 1,
    agentCapabilities: {
      loadSession: false,
      promptCapabilities: { embeddedContext: true },
    },
    agentInfo: { name: "file-agent", title: "File Agent", version: "1.0.0" },
  }),

  sessionNew: async (params) => ({ sessionId: `sess_${Date.now()}` }),

  sessionPrompt: async (params) => {
    const sessionId = params.sessionId;
    const userText = params.prompt
      .filter((p) => p.type === "text")
      .map((p) => p.text)
      .join("\n");

    // Plan ပို့ခြင်း
    agent.sendUpdate({
      sessionId,
      update: {
        sessionUpdate: "plan",
        entries: [
          { content: "Read the requested file", priority: "high", status: "pending" },
          { content: "Analyze the content", priority: "medium", status: "pending" },
        ],
      },
    });

    // File read tool call
    const toolCallId = `call_${Date.now()}`;
    agent.sendUpdate({
      sessionId,
      update: {
        sessionUpdate: "tool_call",
        toolCallId,
        title: "Reading file",
        kind: "read",
        status: "pending",
      },
    });

    // Permission တောင်းခြင်း
    const permission = await agent.requestPermission({
      sessionId,
      toolCall: { toolCallId },
      options: [
        { optionId: "allow", name: "Allow", kind: "allow_once" },
        { optionId: "reject", name: "Reject", kind: "reject_once" },
      ],
    });

    if (permission.outcome.outcome === "selected" && permission.outcome.optionId === "allow") {
      // In_progress
      agent.sendUpdate({
        sessionId,
        update: { sessionUpdate: "tool_call_update", toolCallId, status: "in_progress" },
      });

      // ဖိုင်ဖတ်ခြင်း
      const filePath = path.join(params.cwd || ".", "README.md");
      let content: string;
      try {
        content = await fs.readFile(filePath, "utf-8");
      } catch {
        content = "File not found";
      }

      // Completed
      agent.sendUpdate({
        sessionId,
        update: {
          sessionUpdate: "tool_call_update",
          toolCallId,
          status: "completed",
          content: [{ type: "content", content: { type: "text", text: content } }],
        },
      });
    }

    // Agent response
    agent.sendUpdate({
      sessionId,
      update: {
        sessionUpdate: "agent_message_chunk",
        content: { type: "text", text: "I've read the file for you." },
      },
    });

    return { stopReason: "end_turn" };
  },
});
```

## MCP Server ချိတ်ဆက်သော Agent

```typescript
import { AgentSideConnection } from "@agentclientprotocol/sdk";

const agent = new AgentSideConnection({
  initialize: async (params) => ({
    protocolVersion: 1,
    agentCapabilities: {
      loadSession: false,
      promptCapabilities: { embeddedContext: true },
      mcpCapabilities: { http: true, sse: false },
    },
    agentInfo: { name: "mcp-agent", title: "MCP Agent", version: "1.0.0" },
  }),

  sessionNew: async (params) => {
    // MCP servers ချိတ်ဆက်ခြင်း
    console.error("MCP servers:", params.mcpServers?.map((s) => s.name));

    return { sessionId: `sess_${Date.now()}` };
  },

  sessionPrompt: async (params) => {
    // ... prompt handling
    return { stopReason: "end_turn" };
  },
});
```

## Session Load ပံ့ပိုးသော Agent

```typescript
import { AgentSideConnection } from "@agentclientprotocol/sdk";

// Session history သိမ်းဆည်းခြင်း
const sessions = new Map<string, any[]>();

const agent = new AgentSideConnection({
  initialize: async (params) => ({
    protocolVersion: 1,
    agentCapabilities: {
      loadSession: true,  // loadSession ပံ့ပိုးကြောင်း ကြေညာ
      promptCapabilities: { embeddedContext: true },
    },
    agentInfo: { name: "persistent-agent", title: "Persistent Agent", version: "1.0.0" },
  }),

  sessionNew: async (params) => {
    const sessionId = `sess_${Date.now()}`;
    sessions.set(sessionId, []);
    return { sessionId };
  },

  sessionLoad: async (params) => {
    const history = sessions.get(params.sessionId);
    if (!history) throw new Error("Session not found");

    // History replay
    for (const entry of history) {
      agent.sendUpdate({
        sessionId: params.sessionId,
        update: entry,
      });
    }

    return null; // load ပြီးကြောင်း
  },

  sessionPrompt: async (params) => {
    const history = sessions.get(params.sessionId) || [];

    // User message သိမ်းခြင်း
    history.push({
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: "User said something" },
    });

    // Agent response
    const response = { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "Response" } };
    history.push(response);
    sessions.set(params.sessionId, history);

    agent.sendUpdate({ sessionId: params.sessionId, update: response });

    return { stopReason: "end_turn" };
  },
});
```

## နောက်တစ်ဆင့်

- [TypeScript Client ရေးခြင်း](14-typescript-client.md) ကို ဆက်လေ့လာပါ
