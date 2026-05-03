# ၆။ Initialization - စတင်ခြင်း

## Initialization Phase

Connection တစ်ခု မစမီ Client နှင့် Agent သည် **initialization** phase ကို ဖြတ်သန်းရပါမည်။ ဤ phase တွင်-

- Protocol version ညှိနှိုင်းခြင်း
- Capabilities ဖလှယ်ခြင်း
- Authentication (လိုအပ်ပါက)

## Initialize Request (Client → Agent)

Client သည် `initialize` method ကို ပထမဆုံး ပို့ရပါမည်-

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "method": "initialize",
  "params": {
    "protocolVersion": 1,
    "clientCapabilities": {
      "fs": {
        "readTextFile": true,
        "writeTextFile": true
      },
      "terminal": true
    },
    "clientInfo": {
      "name": "my-editor",
      "title": "My Editor",
      "version": "1.0.0"
    }
  }
}
```

### Parameters ရှင်းလင်းချက်

| Parameter | အမျိုးအစား | လိုအပ်မှု | ရှင်းလင်းချက် |
|-----------|------------|----------|--------------|
| `protocolVersion` | number | လိုအပ် | Client က ပံ့ပိုးသော နောက်ဆုံး protocol version |
| `clientCapabilities` | object | ရွေးချယ်ခွင့်ရှိ | Client က ပံ့ပိုးသော capabilities |
| `clientInfo` | object | ရွေးချယ်ခွင့်ရှိ | Client အကြောင်း အချက်အလက် |

## Client Capabilities

Client က ပံ့ပိုးနိုင်သော capabilities-

```json
{
  "fs": {
    "readTextFile": true,    // fs/read_text_file method ရနိုင်
    "writeTextFile": true    // fs/write_text_file method ရနိုင်
  },
  "terminal": true           // terminal/* methods အားလုံး ရနိုင်
}
```

| Capability | ရှင်းလင်းချက် |
|-----------|--------------|
| `fs.readTextFile` | Agent က ဖိုင်ဖတ်နိုင်မည် |
| `fs.writeTextFile` | Agent က ဖိုင်ရေးနိုင်မည် |
| `terminal` | Agent က shell command များ run နိုင်မည် |

## Initialize Response (Agent → Client)

Agent က response ပြန်ပါ-

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "result": {
    "protocolVersion": 1,
    "agentCapabilities": {
      "loadSession": true,
      "promptCapabilities": {
        "image": true,
        "audio": false,
        "embeddedContext": true
      },
      "mcpCapabilities": {
        "http": true,
        "sse": false
      }
    },
    "agentInfo": {
      "name": "my-agent",
      "title": "My Agent",
      "version": "1.0.0"
    },
    "authMethods": []
  }
}
```

## Agent Capabilities

| Capability | ရှင်းလင်းချက် |
|-----------|--------------|
| `loadSession` | `session/load` method ကို ပံ့ပိုးသည် |
| `promptCapabilities.image` | Prompt တွင် image ထည့်နိုင်သည် |
| `promptCapabilities.audio` | Prompt တွင် audio ထည့်နိုင်သည် |
| `promptCapabilities.embeddedContext` | Prompt တွင် embedded resource ထည့်နိုင်သည် |
| `mcpCapabilities.http` | MCP server ကို HTTP ဖြင့် ချိတ်ဆက်နိုင်သည် |
| `mcpCapabilities.sse` | MCP server ကို SSE ဖြင့် ချိတ်ဆက်နိုင်သည် |

## Protocol Version ညှိနှိုင်းခြင်း

Protocol version သည် **breaking change** များ ရှိမှသာ တိုးပါသည်။

```
Client: "ငါ version 1 ပံ့ပိုးတယ်"
Agent:  "ငါလည်း version 1 ပံ့ပိုးတယ်" → သဘောတူညီချက် ရပြီ!

Client: "ငါ version 2 ပံ့ပိုးတယ်"
Agent:  "ငါက version 1 ပဲ ပံ့ပိုးတယ်" → Client က connection ပိတ်ပြီး user ကို အကြောင်းကြားရမည်
```

**စည်းမျဉ်းများ:**
1. Client သည် ၎င်း ပံ့ပိုးသော **နောက်ဆုံး version** ကို request တွင် ထည့်ရမည်
2. Agent က version ကို ပံ့ပိုးပါက **တူညီသော version** ကို response တွင် ပြန်ရမည်
3. Agent က version ကို မပံ့ပိုးပါက ၎င်း ပံ့ပိုးသော **နောက်ဆုံး version** ကို ပြန်ရမည်

## Authenticate (Optional)

Agent က authentication လိုအပ်ပါက `authenticate` method ကို ခေါ်ရပါမည်-

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "authenticate",
  "params": {
    "method": "oauth2",
    "credentials": {
      "token": "eyJhbGciOiJIUzI1NiIs..."
    }
  }
}
```

Authentication methods များကို initialize response ၏ `authMethods` field တွင် ကြေညာပါသည်။

## TypeScript ဖြင့် Initialization

```typescript
import { ClientSideConnection } from "@agentclientprotocol/sdk";

// Agent subprocess ကို spawn ခြင်း
const agent = spawn("my-agent", ["--acp"]);

// Connection ဖန်တီးခြင်း
const client = new ClientSideConnection({
  process: agent,
  capabilities: {
    fs: { readTextFile: true, writeTextFile: true },
    terminal: true,
  },
  clientInfo: {
    name: "my-editor",
    title: "My Editor",
    version: "1.0.0",
  },
});

// Initialize response ကို စောင့်ခြင်း
const initResult = await client.initialize();
console.log("Agent:", initResult.agentInfo.title);
console.log("Capabilities:", initResult.agentCapabilities);
```

## Python ဖြင့် Initialization

```python
import asyncio
from agent_client_protocol import ClientSideConnection

async def main():
    # Agent subprocess ကို ဖန်တီးခြင်း
    process = await asyncio.create_subprocess_exec(
        "my-agent", "--acp",
        stdin=asyncio.subprocess.PIPE,
        stdout=asyncio.subprocess.PIPE,
    )

    # Connection ဖန်တီးခြင်း
    client = ClientSideConnection(
        process=process,
        client_info={"name": "my-editor", "version": "1.0.0"},
    )

    # Initialize
    result = await client.initialize()
    print(f"Agent: {result.agent_info['title']}")

asyncio.run(main())
```

## အမှားများ ကိုင်တွယ်ခြင်း

Version မတူပါက-

```json
// Client က version 2 တောင်းသည်၊ Agent က version 1 ပဲ ပံ့ပိုးသည်
{
  "jsonrpc": "2.0",
  "id": 0,
  "result": {
    "protocolVersion": 1,  // Agent က version 1 ပြန်သည်
    "agentCapabilities": { ... }
  }
}

// Client က version 1 မပံ့ပိုးပါက connection ပိတ်ပြီး user ကို အကြောင်းကြားရမည်
```

## နောက်တစ်ဆင့်

- [Session စီမံခန့်ခွဲခြင်း](07-session-management.md) ကို ဆက်လေ့လာပါ
