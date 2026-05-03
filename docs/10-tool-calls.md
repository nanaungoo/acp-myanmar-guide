# ၁၀။ Tool Calls - Tool ခေါ်သုံးခြင်း

## Tool Calls ဆိုတာဘာလဲ

Tool calls ဆိုတာ LLM က prompt turn အတွင်း Agent ကို **လုပ်ဆောင်ခိုင်းသော** actions များ ဖြစ်ပါသည်။ LLM က external systems များနှင့် အပြန်အလှန် လုပ်ဆောင်ရန် ဆုံးဖြတ်သောအခါ tool calls များ ဖန်တီးပါသည်-

- ဖိုင်ဖတ်ခြင်း
- ကုဒ် run ခြင်း
- ဒေတာ ရှာဖွေခြင်း
- External API ခေါ်ခြင်း

## Tool Call Lifecycle

```
pending → in_progress → completed / failed
```

| Status | ရှင်းလင်းချက် |
|--------|--------------|
| `pending` | Tool call စတင်ရန် စောင့်ဆိုင်းနေသည် (input streaming သို့မဟုတ် approval စောင့်နေ) |
| `in_progress` | Tool call လက်ရှိ run နေသည် |
| `completed` | Tool call အောင်မြင်စွာ ပြီးဆုံးသည် |
| `failed` | Tool call ချို့ယွင်းသည် |

## Tool Call ဖန်တီးခြင်း

LLM က tool invocation တောင်းသောအခါ Agent က Client သို့ အကြောင်းကြားပါသည်-

```json
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_abc123def456",
    "update": {
      "sessionUpdate": "tool_call",
      "toolCallId": "call_001",
      "title": "Reading configuration file",
      "kind": "read",
      "status": "pending"
    }
  }
}
```

### Parameters

| Parameter | အမျိုးအစား | လိုအပ်မှု | ရှင်းလင်းချက် |
|-----------|------------|----------|--------------|
| `toolCallId` | string | လိုအပ် | Session အတွင်း unique ID |
| `title` | string | လိုအပ် | ဖတ်ရလွယ်သော ခေါင်းစဉ် |
| `kind` | ToolKind | ရွေးချယ်ခွင့်ရှိ | Tool အမျိုးအစား |
| `status` | ToolCallStatus | ရွေးချယ်ခွင့်ရှိ | လက်ရှိ status |
| `content` | array | ရွေးချယ်ခွင့်ရှိ | Tool output |
| `locations` | array | ရွေးချယ်ခွင့်ရှိ | ထိခိုက်သော file locations |
| `rawInput` | object | ရွေးချယ်ခွင့်ရှိ | Tool input parameters |
| `rawOutput` | object | ရွေးချယ်ခွင့်ရှိ | Tool output |

## Tool Kinds

Client က tool kind ကို ကြည့်၍ icon နှင့် UI ပြင်ဆင်နိုင်ပါသည်-

| Kind | ရှင်းလင်းချက် |
|------|--------------|
| `read` | ဖိုင် သို့မဟုတ် ဒေတာ ဖတ်ခြင်း |
| `edit` | ဖိုင် သို့မဟုတ် content ပြင်ဆင်ခြင်း |
| `delete` | ဖိုင် သို့မဟုတ် ဒေတာ ဖျက်ခြင်း |
| `move` | ဖိုင်ရွှေ့ခြင်း သို့မဟုတ် အမည်ပြောင်းခြင်း |
| `search` | အချက်အလက် ရှာဖွေခြင်း |
| `execute` | Command သို့မဟုတ် code run ခြင်း |
| `think` | အတွင်းပိုင်း အကြောင်းပြချက် သို့မဟုတ် စီစဉ်ခြင်း |
| `fetch` | External data ရယူခြင်း |
| `other` | အခြား (default) |

## Tool Call Update (အပ်ဒိတ်)

Tool run နေစဉ် Agent က progress update များ ပို့နိုင်ပါသည်-

```json
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_abc123def456",
    "update": {
      "sessionUpdate": "tool_call_update",
      "toolCallId": "call_001",
      "status": "in_progress",
      "content": [
        {
          "type": "content",
          "content": {
            "type": "text",
            "text": "Found 3 configuration files..."
          }
        }
      ]
    }
  }
}
```

Update တွင် `toolCallId` မှလွဲ၍ ကျန် fields အားလုံး **optional** ဖြစ်ပါသည်။ ပြောင်းလဲသော fields များကိုသာ ထည့်ရပါသည်။

## Permission တောင်းခြင်း

Tool call မလုပ်မီ Agent က permission တောင်းနိုင်ပါသည်-

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "session/request_permission",
  "params": {
    "sessionId": "sess_abc123def456",
    "toolCall": {
      "toolCallId": "call_001"
    },
    "options": [
      {
        "optionId": "allow-once",
        "name": "Allow once",
        "kind": "allow_once"
      },
      {
        "optionId": "allow-always",
        "name": "Always allow",
        "kind": "allow_always"
      },
      {
        "optionId": "reject-once",
        "name": "Reject",
        "kind": "reject_once"
      }
    ]
  }
}
```

Client က user decision ပြန်ပါ-

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "result": {
    "outcome": {
      "outcome": "selected",
      "optionId": "allow-once"
    }
  }
}
```

Cancellation ဖြစ်ပါက-

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "result": {
    "outcome": {
      "outcome": "cancelled"
    }
  }
}
```

## Tool Call Content Types

### Regular Content

ပုံမှန် content blocks (text, image, etc.):

```json
{
  "type": "content",
  "content": {
    "type": "text",
    "text": "Analysis complete. Found 3 issues."
  }
}
```

### Diffs

ဖိုင်ပြင်ဆင်ချက်များကို diff အဖြစ် ပြသခြင်း:

```json
{
  "type": "diff",
  "path": "/home/user/project/src/config.json",
  "oldText": "{\n  \"debug\": false\n}",
  "newText": "{\n  \"debug\": true\n}"
}
```

| Field | လိုအပ်မှု | ရှင်းလင်းချက် |
|-------|----------|--------------|
| `path` | လိုအပ် | ပြင်ဆင်သော ဖိုင်၏ absolute path |
| `oldText` | ရွေးချယ်ခွင့်ရှိ | မူရင်း content (ဖိုင်အသစ်အတွက် null) |
| `newText` | လိုအပ် | ပြင်ဆင်ပြီးနောက် content |

### Terminals

Command execution မှ live terminal output:

```json
{
  "type": "terminal",
  "terminalId": "term_xyz789"
}
```

## Following the Agent

Tool calls က မည်သည့်ဖိုင်များကို access/modifying လုပ်နေသည်ကို file locations ဖြင့် အစီရင်ခံနိုင်ပါသည်-

```json
{
  "path": "/home/user/project/src/main.py",
  "line": 42
}
```

Client က "follow-along" feature အဖြစ် Agent ၏ လက်ရှိ လုပ်ဆောင်နေသော ဖိုင်များကို real-time ပြသနိုင်ပါသည်။

## TypeScript ဖြင့် Tool Call ကိုင်တွယ်ခြင်း

```typescript
// Agent side - tool call report ခြင်း
connection.onSessionPrompt(async (params) => {
  // Tool call ဖန်တီးခြင်း
  connection.sendUpdate({
    sessionId: params.sessionId,
    update: {
      sessionUpdate: "tool_call",
      toolCallId: "call_001",
      title: "Reading file",
      kind: "read",
      status: "pending",
    },
  });

  // Permission တောင်းခြင်း
  const permission = await connection.requestPermission({
    sessionId: params.sessionId,
    toolCall: { toolCallId: "call_001" },
    options: [
      { optionId: "allow", name: "Allow", kind: "allow_once" },
    ],
  });

  if (permission.outcome.outcome === "selected") {
    // Tool run ခြင်း
    connection.sendUpdate({
      sessionId: params.sessionId,
      update: {
        sessionUpdate: "tool_call_update",
        toolCallId: "call_001",
        status: "in_progress",
      },
    });

    const result = await readFile("/path/to/file");

    // Completed
    connection.sendUpdate({
      sessionId: params.sessionId,
      update: {
        sessionUpdate: "tool_call_update",
        toolCallId: "call_001",
        status: "completed",
        content: [{ type: "content", content: { type: "text", text: result } }],
      },
    });
  }
});
```

## နောက်တစ်ဆင့်

- [File System နှင့် Terminal](11-filesystem-terminal.md) ကို ဆက်လေ့လာပါ
