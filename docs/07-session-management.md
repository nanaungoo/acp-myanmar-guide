# ၇။ Session စီမံခန့်ခွဲခြင်း

## Session ဆိုတာဘာလဲ

Session ဆိုတာ Client နှင့် Agent ကြား **စကားဝိုင်းတစ်ခု** ကို ကိုယ်စားပြုပါသည်။ Session တစ်ခုစီတွင်-

- **Context** - လက်ရှိ အခြေအနေ
- **Conversation History** - စကားဝိုင်း မှတ်တမ်း
- **State** - အခြေအနေ အချက်အလက်

## Session ဖန်တီးခြင်း (session/new)

Initialization ပြီးနောက် session အသစ် ဖန်တီးနိုင်ပါသည်-

### Request

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "session/new",
  "params": {
    "cwd": "/home/user/my-project",
    "mcpServers": [
      {
        "name": "filesystem",
        "command": "/path/to/mcp-server",
        "args": ["--stdio"],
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

### Parameters

| Parameter | အမျိုးအစား | လိုအပ်မှု | ရှင်းလင်းချက် |
|-----------|------------|----------|--------------|
| `cwd` | string | လိုအပ် | Working directory (absolute path) |
| `mcpServers` | array | ရွေးချယ်ခွင့်ရှိ | MCP server configurations |

### Response

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "sessionId": "sess_abc123def456"
  }
}
```

## Working Directory (cwd)

`cwd` parameter သည် session ၏ **file system context** ကို သတ်မှတ်ပါသည်-

- **Absolute path** ဖြစ်ရမည်
- Agent subprocess ဘယ်မှာ spawn ဖြစ်ဖြစ် ဤ directory ကို သုံးရမည်
- File system tool operations အတွက် boundary အဖြစ် ဆောင်ရွက်သည်

## MCP Server Configuration

### Stdio Transport (အခြေခံ)

```json
{
  "name": "filesystem",
  "command": "/path/to/mcp-server",
  "args": ["--stdio"],
  "env": [
    {
      "name": "API_KEY",
      "value": "secret123"
    }
  ]
}
```

| Field | ရှင်းလင်းချက် |
|-------|--------------|
| `name` | Server ၏ အမည် (ဖတ်ရလွယ်သော) |
| `command` | MCP server executable ၏ absolute path |
| `args` | Command-line arguments |
| `env` | Environment variables |

### HTTP Transport (ရွေးချယ်ခွင့်ရှိ)

```json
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
```

### SSE Transport (ရွေးချယ်ခွင့်ရှိ - deprecated)

```json
{
  "type": "sse",
  "name": "event-stream",
  "url": "https://events.example.com/mcp",
  "headers": [
    {
      "name": "X-API-Key",
      "value": "apikey456"
    }
  ]
}
```

## Session ပြန်ဖွင့်ခြင်း (session/load)

Agent က `loadSession` capability ပံ့ပိုးပါက session ဟောင်းများကို ပြန်ဖွင့်နိုင်ပါသည်။

### Support စစ်ဆေးခြင်း

```json
// initialize response တွင်
{
  "agentCapabilities": {
    "loadSession": true  // ဤ field ကို စစ်ဆေးပါ
  }
}
```

### Request

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "session/load",
  "params": {
    "sessionId": "sess_789xyz",
    "cwd": "/home/user/project",
    "mcpServers": [
      {
        "name": "filesystem",
        "command": "/path/to/mcp-server",
        "args": ["--mode", "filesystem"],
        "env": []
      }
    ]
  }
}
```

### Agent မှ History Replay

Agent သည် conversation history ကို `session/update` notifications ဖြင့် **ပြန်ပို့** ပါမည်-

```json
// User message ပြန်ပို့ခြင်း
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_789xyz",
    "update": {
      "sessionUpdate": "user_message_chunk",
      "content": {
        "type": "text",
        "text": "What's the capital of France?"
      }
    }
  }
}

// Agent response ပြန်ပို့ခြင်း
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_789xyz",
    "update": {
      "sessionUpdate": "agent_message_chunk",
      "content": {
        "type": "text",
        "text": "The capital of France is Paris."
      }
    }
  }
}
```

History replay ပြီးနောက် Agent က response ပြန်ပါ-

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": null
}
```

## Session ပြန်ဆက်ခြင်း (session/resume)

Agent က `sessionCapabilities.resume` ပံ့ပိုးပါက history replay မပါဘဲ session ကို ပြန်ဆက်နိုင်ပါသည်-

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "session/resume",
  "params": {
    "sessionId": "sess_789xyz",
    "cwd": "/home/user/project",
    "mcpServers": [...]
  }
}
```

`session/load` နှင့် ကွာခြားချက်- history replay **မလုပ်**ပါ။ Agent က session context ကို restore ပြီးပါက response ပြန်ပါ-

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {}
}
```

## Session ပိတ်ခြင်း (session/close)

Agent က `sessionCapabilities.close` ပံ့ပိုးပါက session ကို ပိတ်နိုင်ပါသည်-

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "session/close",
  "params": {
    "sessionId": "sess_789xyz"
  }
}
```

Agent က-
- လက်ရှိ work ကို cancel လုပ်ပါမည် (session/cancel ကဲ့သို့)
- Session resources များကို လွှတ်ပေးပါမည်

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {}
}
```

## Session ID

`session/new` မှ ပြန်သော session ID သည် unique identifier ဖြစ်ပြီး-

- `session/prompt` - message ပို့ရန်
- `session/cancel` - operation ပယ်ဖျက်ရန်
- `session/load` - session ပြန်ဖွင့်ရန်
- `session/resume` - session ပြန်ဆက်ရန်
- `session/close` - session ပိတ်ရန်

တို့တွင် အသုံးပြုပါသည်။

## TypeScript ဖြင့် Session စီမံခြင်း

```typescript
// Session အသစ် ဖန်တီးခြင်း
const session = await client.sessionNew({
  cwd: "/home/user/project",
  mcpServers: [
    {
      name: "filesystem",
      command: "/path/to/mcp-server",
      args: ["--stdio"],
    },
  ],
});
console.log("Session ID:", session.sessionId);

// Session ပြန်ဖွင့်ခြင်း
if (client.agentCapabilities.loadSession) {
  await client.sessionLoad({
    sessionId: "sess_old123",
    cwd: "/home/user/project",
    mcpServers: [],
  });
}
```

## နောက်တစ်ဆင့်

- [Prompt Turn - စကားဝိုင်းစီးဆင်းပုံ](08-prompt-turn.md) ကို ဆက်လေ့လာပါ
