# ၁၈။ Custom Extensions ရေးခြင်း

## Extension ဘာကြောင့် ရေးသလဲ

ACP protocol သည် standard features များ ပေးပါသည်။ သို့သော် သင့် application ၏ လိုအပ်ချက်အရ custom functionality ထပ်တိုးရန် လိုအပ်နိုင်ပါသည်-

- Editor-specific features (buffer management, syntax tree)
- Agent-specific capabilities (code review, test generation)
- Custom events (file open/save notifications)

## Extension Mechanism သုံးမျိုး

### ၁. `_meta` Field ဖြင့် Custom Data

Types အားလုံးတွင် `_meta` field ထည့်နိုင်ပါသည်-

```typescript
// Request တွင် custom data ထည့်ခြင်း
await client.sessionPrompt({
  sessionId: session.sessionId,
  prompt: [{ type: "text", text: "Hello" }],
  _meta: {
    "myapp.requestId": "req_123",
    "myapp.debugMode": true,
    "myapp.source": "keyboard-shortcut",
  },
});

// Content block တွင် custom data ထည့်ခြင်း
{
  "type": "text",
  "text": "Hello",
  "_meta": {
    "myapp.highlight": true,
    "myapp.importance": "high"
  }
}
```

### ၂. Extension Methods (`_` prefix)

Custom request နှင့် notification များ-

```typescript
// Agent → Client custom request
const buffers = await agent.sendRequest("_myapp/get_buffers", {
  language: "rust",
});

// Client → Agent custom request
const analysis = await client.sendRequest("_myapp/analyze_code", {
  path: "/src/main.rs",
});

// Custom notification (response မလို)
agent.sendNotification("_myapp/file_opened", {
  path: "/src/main.rs",
  timestamp: Date.now(),
});
```

### ၃. Custom Capabilities

Initialize တွင် custom capabilities ကြေညာခြင်း-

```typescript
// Agent က custom capability ကြေညာခြင်း
const initResult = {
  protocolVersion: 1,
  agentCapabilities: {
    loadSession: true,
    _meta: {
      "myapp": {
        codeReview: true,
        testGeneration: true,
        refactoring: true,
      },
    },
  },
  agentInfo: { name: "my-agent", title: "My Agent", version: "1.0.0" },
};

// Client က custom capability စစ်ဆေးခြင်း
const initResult = await client.initialize();
const agentMeta = initResult.agentCapabilities._meta;

if (agentMeta?.myapp?.codeReview) {
  // Code review feature သုံးနိုင်သည်
  const review = await client.sendRequest("_myapp/review_code", {
    path: "/src/main.ts",
  });
}
```

## Editor Extension ဥပမာ

### Zed-style Workspace Extension

```typescript
// Agent ဘက်မှ
agent.setRequestHandler("_zed.dev/workspace/buffers", async (params) => {
  const buffers = await getOpenBuffers(params.language);
  return {
    buffers: buffers.map((b) => ({
      id: b.id,
      path: b.path,
      language: b.language,
      modified: b.modified,
    })),
  };
});

agent.setRequestHandler("_zed.dev/workspace/symbols", async (params) => {
  const symbols = await getDocumentSymbols(params.path);
  return { symbols };
});

// Notification handler
agent.setNotificationHandler("_zed.dev/file_saved", async (params) => {
  console.error(`File saved: ${params.path}`);
  // File save event ကို ကိုင်တွယ်ခြင်း
});
```

### Client ဘက်မှ

```typescript
// Client က custom capability ကြေညာခြင်း
const clientCapabilities = {
  fs: { readTextFile: true, writeTextFile: true },
  terminal: true,
  _meta: {
    "zed.dev": {
      workspace: true,
      fileNotifications: true,
      symbolProvider: true,
    },
  },
};

// Agent က capability စစ်ဆေးပြီး custom method ခေါ်ခြင်း
const initResult = await client.initialize();
if (initResult.agentCapabilities._meta?.["zed.dev"]?.workspace) {
  const buffers = await client.sendRequest("_zed.dev/workspace/buffers", {});
}
```

## Agent Extension ဥပမာ

### Code Review Extension

```typescript
// Agent က code review capability ကြေညာခြင်း
agentCapabilities: {
  _meta: {
    "my-agent": {
      codeReview: true,
      severity_levels: ["error", "warning", "info"],
    },
  },
}

// Client က code review တောင်းခြင်း
const review = await client.sendRequest("_my-agent/review_code", {
  path: "/src/auth.ts",
  rules: ["security", "performance"],
});

// Response
{
  "issues": [
    {
      "line": 42,
      "severity": "error",
      "message": "SQL injection vulnerability",
      "suggestion": "Use parameterized queries"
    }
  ],
  "summary": "Found 1 error, 3 warnings"
}
```

### Test Generation Extension

```typescript
const tests = await client.sendRequest("_my-agent/generate_tests", {
  path: "/src/utils.ts",
  framework: "jest",
  coverage: true,
});
```

## Namespace Convention

Custom methods နှင့် capabilities အတွက် namespace convention-

```
_<domain>/<feature>

ဥပမာများ:
_zed.dev/workspace/buffers
_myapp/code-review
_my-agent/generate_tests
_editor/file_notifications
```

## Error Handling for Extensions

Custom method ကို မသိပါက-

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

Custom capability မရှိပါက method မခေါ်မီ သိနိုင်ပါသည်-

```typescript
// Capability စစ်ဆေးပြီးမှ ခေါ်ခြင်း
if (agentMeta?.myapp?.codeReview) {
  // Method ခေါ်ခြင်း
} else {
  // Fallback behavior
}
```

## Best Practices

1. **Underscore prefix** အမြဲသုံးပါ
2. **Namespace** သုံးပါ (`_domain/feature`)
3. **Capability ကြေညာပါ** - method မခေါ်မီ သိနိုင်ရန်
4. **Graceful fallback** - extension မရှိပါက default behavior ရှိပါ
5. **Documentation** - extension methods များကို မှတ်တမ်းတင်ပါ

## နောက်တစ်ဆင့်

- [Session Persistence နှင့် Resume](19-session-persistence.md) ကို ဆက်လေ့လာပါ
