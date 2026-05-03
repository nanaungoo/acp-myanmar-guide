# ၁၂။ Extensibility - ထပ်တိုးခြင်း

## Extension Mechanisms

ACP သည် core protocol ၏ compatibility ကို ထိန်းသိမ်းရင်း custom functionality ထပ်တိုးနိုင်သော built-in extension mechanisms ပေးပါသည်။

## ၁. `_meta` Field

Protocol အတွင်း types အားလုံးတွင် `_meta` field ပါဝင်ပြီး custom information ထည့်နိုင်ပါသည်-

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "session/prompt",
  "params": {
    "sessionId": "sess_abc123def456",
    "prompt": [
      {
        "type": "text",
        "text": "Hello, world!"
      }
    ],
    "_meta": {
      "traceparent": "00-80e1afed08e019fc1110464cfa66635c-7a085853722dc6d2-01",
      "myapp.debugMode": true
    }
  }
}
```

### Reserved Keys

W3C trace context keys များကို MCP interop အတွက် **reserved** ထားပါသည်-

- `traceparent`
- `tracestate`
- `baggage`

### စည်းမျဉ်းများ

- Root-level custom fields **မထည့်ရ** (spec ၏ type များတွင်)
- `_meta` field အတွင်းတွင်သာ custom data ထည့်ရ

## ၂. Extension Methods

Method အမည် **underscore (`_`) ဖြင့် စတင်** သော methods များကို custom extensions အဖြစ် သုံးနိုင်ပါသည်-

### Custom Request

```json
// Agent → Client (custom method)
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "_myapp/get_workspace_buffers",
  "params": {
    "language": "rust"
  }
}
```

Response:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "buffers": [
      { "id": 0, "path": "/home/user/project/src/main.rs" },
      { "id": 1, "path": "/home/user/project/src/editor.rs" }
    ]
  }
}
```

### Custom Notification

```json
{
  "jsonrpc": "2.0",
  "method": "_myapp/file_opened",
  "params": {
    "path": "/home/user/project/src/editor.rs"
  }
}
```

### မသိသော Method ကိုင်တွယ်ခြင်း

Custom request ကို မသိပါက standard error ပြန်ပါ-

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32601,
    "message": "Method not found"
  }
}
```

Custom notification ကို မသိပါက **ignore** လုပ်သင့်ပါသည်။

## ၃. Custom Capabilities

Capabilities တွင် `_meta` field ဖြင့် custom capabilities ကြေညာနိုင်ပါသည်-

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "result": {
    "protocolVersion": 1,
    "agentCapabilities": {
      "loadSession": true,
      "_meta": {
        "myapp": {
          "workspace": true,
          "fileNotifications": true
        }
      }
    }
  }
}
```

Client က initialize တွင် custom capabilities ကို စစ်ဆေးပြီး behavior ပြောင်းနိုင်ပါသည်-

```typescript
// Custom capability စစ်ဆေးခြင်း
const agentMeta = initResult.agentCapabilities._meta;
if (agentMeta?.myapp?.workspace) {
  // Custom workspace method ကို သုံးနိုင်သည်
  const buffers = await connection.sendRequest(
    "_myapp/get_workspace_buffers",
    { language: "rust" }
  );
}
```

## Extension Pattern များ

### Pattern 1: Editor-specific Features

```json
// Editor က Agent ထံ custom method ပို့ခြင်း
{
  "method": "_zed.dev/workspace/buffers",
  "params": { "language": "rust" }
}
```

### Pattern 2: Agent-specific Capabilities

```json
// Agent က custom capability ကြေညာခြင်း
{
  "agentCapabilities": {
    "_meta": {
      "my-agent": {
        "codeReview": true,
        "testGeneration": true
      }
    }
  }
}
```

### Pattern 3: Custom Event Notifications

```json
// Editor က file event အကြောင်းကြားခြင်း
{
  "method": "_zed.dev/file_opened",
  "params": { "path": "/src/main.rs" }
}

{
  "method": "_zed.dev/file_saved",
  "params": { "path": "/src/main.rs" }
}
```

## TypeScript ဖြင့် Extension ရေးခြင်း

```typescript
// Custom request handler ထည့်ခြင်း
connection.setRequestHandler(
  "_myapp/get_buffers",
  async (params) => {
    const buffers = await getOpenBuffers(params.language);
    return { buffers };
  }
);

// Custom notification ပို့ခြင်း
connection.sendNotification("_myapp/file_changed", {
  path: "/src/main.rs",
  changeType: "modified",
});
```

## Compatibility Tips

1. **Underscore prefix** - Custom methods အားလုံး `_` ဖြင့် စတင်ပါ
2. **Capability check** - Method မခေါ်မီ capability အမြဲစစ်ဆေးပါ
3. **Graceful fallback** - Custom method မရပါက default behavior ရှိပါ
4. **Namespace** - Custom capabilities တွင် namespace prefix သုံးပါ (e.g., `myapp.feature`)

## နောက်တစ်ဆင့်

- [TypeScript Agent ရေးခြင်း](13-typescript-agent.md) ကို ဆက်လေ့လာပါ
