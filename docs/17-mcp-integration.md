# ၁၇။ MCP Server ချိတ်ဆက်ခြင်း

## MCP ဆိုတာဘာလဲ

**Model Context Protocol (MCP)** သည် AI Model များကို external tools နှင့် data sources များနှင့် ချိတ်ဆက်ပေးသော protocol ဖြစ်ပါသည်။ ACP တွင် MCP server များကို session setup အတွင်း ချိတ်ဆက်နိုင်ပါသည်။

## MCP Integration Flow

```
┌──────────┐     ACP      ┌──────────┐     MCP      ┌──────────────┐
│  Client  │ ←──────────→ │  Agent   │ ←──────────→ │  MCP Server  │
│ (Editor) │              │          │              │ (Tools/Data) │
└──────────┘              └──────────┘              └──────────────┘
```

## Session ဖန်တီးရာတွင် MCP Server ထည့်ခြင်း

### Stdio Transport

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "session/new",
  "params": {
    "cwd": "/home/user/project",
    "mcpServers": [
      {
        "name": "filesystem",
        "command": "/usr/local/bin/mcp-server-filesystem",
        "args": ["--stdio", "/home/user/project"],
        "env": [
          {
            "name": "API_KEY",
            "value": "secret123"
          }
        ]
      }
    ]
  }
}
```

### HTTP Transport

⚠️ Agent က `mcpCapabilities.http` ပံ့ပိုးပါကသာ သုံးနိုင်သည်။

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "session/new",
  "params": {
    "cwd": "/home/user/project",
    "mcpServers": [
      {
        "type": "http",
        "name": "api-server",
        "url": "https://api.example.com/mcp",
        "headers": [
          {
            "name": "Authorization",
            "value": "Bearer token123"
          }
        ]
      }
    ]
  }
}
```

## Agent ဘက်မှ MCP Handling

Agent က MCP servers ကို connect ပြီး tools များကို LLM သို့ ပေးနိုင်ပါသည်-

```typescript
// TypeScript Agent
const agent = new AgentSideConnection({
  initialize: async (params) => ({
    protocolVersion: 1,
    agentCapabilities: {
      loadSession: false,
      promptCapabilities: { embeddedContext: true },
      mcpCapabilities: {
        http: true,  // HTTP transport ပံ့ပိုးကြောင်း
        sse: false,
      },
    },
    agentInfo: { name: "mcp-agent", title: "MCP Agent", version: "1.0.0" },
  }),

  sessionNew: async (params) => {
    // MCP servers ချိတ်ဆက်ခြင်း
    const mcpServers = params.mcpServers || [];

    for (const serverConfig of mcpServers) {
      console.error(`Connecting to MCP: ${serverConfig.name}`);

      if ("command" in serverConfig) {
        // Stdio transport
        await connectStdioMcp(serverConfig);
      } else if ("url" in serverConfig) {
        // HTTP transport
        await connectHttpMcp(serverConfig);
      }
    }

    return { sessionId: `sess_${Date.now()}` };
  },
});
```

## Client ဘက်မှ MCP Server Configuration

Client က MCP servers ကို configure လုပ်ပြီး Agent သို့ ပို့နိုင်ပါသည်-

```typescript
// TypeScript Client
const session = await client.sessionNew({
  cwd: "/home/user/project",
  mcpServers: [
    // Filesystem server
    {
      name: "filesystem",
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-filesystem", "/home/user/project"],
    },
    // GitHub server
    {
      name: "github",
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-github"],
      env: [
        { name: "GITHUB_TOKEN", value: process.env.GITHUB_TOKEN! },
      ],
    },
    // Web search server (HTTP)
    {
      type: "http",
      name: "web-search",
      url: "https://mcp-search.example.com",
      headers: [
        { name: "Authorization", value: `Bearer ${process.env.SEARCH_API_KEY}` },
      ],
    },
  ],
});
```

## လူကြိုက်များသော MCP Servers

| Server | ရှင်းလင်းချက် | Transport |
|--------|--------------|-----------|
| `@modelcontextprotocol/server-filesystem` | ဖိုင်စနစ် access | stdio |
| `@modelcontextprotocol/server-github` | GitHub API | stdio |
| `@modelcontextprotocol/server-gitlab` | GitLab API | stdio |
| `@modelcontextprotocol/server-postgres` | PostgreSQL | stdio |
| `@modelcontextprotocol/server-slack` | Slack API | stdio |
| `@modelcontextprotocol/server-memory` | Memory/knowledge graph | stdio |

## Capability စစ်ဆေးခြင်း

MCP transport မသုံးမီ Agent capabilities ကို စစ်ဆေးပါ-

```typescript
const initResult = await client.initialize();

// HTTP transport စစ်ဆေးခြင်း
if (initResult.agentCapabilities.mcpCapabilities?.http) {
  // HTTP MCP server သုံးနိုင်သည်
}

// SSE transport စစ်ဆေးခြင်း
if (initResult.agentCapabilities.mcpCapabilities?.sse) {
  // SSE MCP server သုံးနိုင်သည် (deprecated)
}
```

## MCP Tools ကို Agent မှ သုံးခြင်း

Agent က MCP server မှ tools များကို ရယူပြီး LLM သို့ ပေးနိုင်ပါသည်-

```typescript
// MCP server မှ tools ရယူခြင်း
const tools = await mcpClient.listTools();

// LLM သို့ tools ပို့ခြင်း
const llmResponse = await llm.chat({
  messages: conversationHistory,
  tools: tools.map((tool) => ({
    name: tool.name,
    description: tool.description,
    parameters: tool.inputSchema,
  })),
});

// Tool call ရှိပါက MCP server တွင် run ခြင်း
if (llmResponse.toolCalls) {
  for (const toolCall of llmResponse.toolCalls) {
    const result = await mcpClient.callTool({
      name: toolCall.name,
      arguments: toolCall.arguments,
    });
    // Result ကို conversation တွင် ထည့်ခြင်း
  }
}
```

## နောက်တစ်ဆင့်

- [Custom Extensions ရေးခြင်း](18-custom-extensions.md) ကို ဆက်လေ့လာပါ
