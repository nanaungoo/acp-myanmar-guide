# ၈။ Prompt Turn - စကားဝိုင်းစီးဆင်းပုံ

## Prompt Turn ဆိုတာဘာလဲ

Prompt Turn ဆိုတာ Client မှ user message ပို့ခြင်းမှ စ၍ Agent က response ပြီးဆုံးသည်အထိ **အပြည့်အစုံ interaction cycle** ဖြစ်ပါသည်။

## Prompt Turn Lifecycle

```
User Message → Agent Processing → Output Report → Tool Calls → Continue/End
```

### အဆင့် ၆ ဆင့်

```
┌──────────────────────────────────────────────────────────┐
│ အဆင့် ၁: User Message (User မက်ဆေ့ချ်)                   │
│   Client → Agent: session/prompt                         │
├──────────────────────────────────────────────────────────┤
│ အဆင့် ၂: Agent Processing (Agent လုပ်ဆောင်ခြင်း)          │
│   Agent က LLM ကို ပို့သည်                                │
├──────────────────────────────────────────────────────────┤
│ အဆင့် ၃: Agent Reports Output (Agent အဖြေပို့ခြင်း)       │
│   Agent → Client: session/update notifications           │
├──────────────────────────────────────────────────────────┤
│ အဆင့် ၄: Check Completion (ပြီးမပြီး စစ်ဆေးခြင်း)        │
│   Tool calls မရှိရင် turn ပြီးသည်                         │
├──────────────────────────────────────────────────────────┤
│ အဆင့် ၅: Tool Invocation (Tool ခေါ်သုံးခြင်း)            │
│   Permission တောင်းခြင်း → Tool run ခြင်း                  │
├──────────────────────────────────────────────────────────┤
│ အဆင့် ၆: Continue (ဆက်လက်ခြင်း)                         │
│   Tool result ကို LLM ပြန်ပို့ပြီး cycle ဆက်သည်           │
└──────────────────────────────────────────────────────────┘
```

## အဆင့် ၁: User Message

Client က `session/prompt` ဖြင့် user message ပို့သည်-

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "session/prompt",
  "params": {
    "sessionId": "sess_abc123def456",
    "prompt": [
      {
        "type": "text",
        "text": "Can you analyze this code for potential issues?"
      },
      {
        "type": "resource",
        "resource": {
          "uri": "file:///home/user/project/main.py",
          "mimeType": "text/x-python",
          "text": "def process_data(items):\n    for item in items:\n        print(item)"
        }
      }
    ]
  }
}
```

### Prompt Content Types

| Type | လိုအပ်သော Capability | ရှင်းလင်းချက် |
|------|---------------------|--------------|
| `text` | မလို | စာသား မက်ဆေ့ချ် |
| `image` | `promptCapabilities.image` | Base64-encoded image |
| `audio` | `promptCapabilities.audio` | Base64-encoded audio |
| `resource` | `promptCapabilities.embeddedContext` | Embedded file/resource |
| `resource_link` | မလို | Resource reference |

## အဆင့် ၂: Agent Processing

Agent က user message ကို LLM သို့ ပို့ပြီး **text content** သို့မဟုတ် **tool calls** ပြန်ရပါသည်။

## အဆင့် ၃: Agent Reports Output

Agent က `session/update` notifications ဖြင့် LLM ၏ output ကို Client သို့ ပို့ပါသည်။

### Plan (အစီအစဉ်)

```json
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_abc123def456",
    "update": {
      "sessionUpdate": "plan",
      "entries": [
        {
          "content": "Check for syntax errors",
          "priority": "high",
          "status": "pending"
        },
        {
          "content": "Identify potential type issues",
          "priority": "medium",
          "status": "pending"
        }
      ]
    }
  }
}
```

### Agent Message Chunk (စာသား response)

```json
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_abc123def456",
    "update": {
      "sessionUpdate": "agent_message_chunk",
      "content": {
        "type": "text",
        "text": "I'll analyze your code for potential issues..."
      }
    }
  }
}
```

### Tool Call (Tool ခေါ်သုံးခြင်း)

```json
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_abc123def456",
    "update": {
      "sessionUpdate": "tool_call",
      "toolCallId": "call_001",
      "title": "Analyzing Python code",
      "kind": "other",
      "status": "pending"
    }
  }
}
```

## အဆင့် ၄: Completion စစ်ဆေးခြင်း

Tool calls မရှိပါက turn ပြီးဆုံးပြီး Agent က `session/prompt` response ပြန်ပါ-

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "stopReason": "end_turn"
  }
}
```

## အဆင့် ၅: Tool Invocation

Tool calls ရှိပါက-

### Permission တောင်းခြင်း (Optional)

```json
// Agent → Client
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
        "optionId": "reject-once",
        "name": "Reject",
        "kind": "reject_once"
      }
    ]
  }
}
```

### Permission Response

```json
// Client → Agent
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

### Permission Option Kinds

| Kind | ရှင်းလင်းချက် |
|------|--------------|
| `allow_once` | ဤတစ်ကြိမ်သာ ခွင့်ပြု |
| `allow_always` | အမြဲတမ်း ခွင့်ပြု |
| `reject_once` | ဤတစ်ကြိမ်သာ ပယ်ချ |
| `reject_always` | အမြဲတမ်း ပယ်ချ |

### Tool Execution Status

```json
// in_progress
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_abc123def456",
    "update": {
      "sessionUpdate": "tool_call_update",
      "toolCallId": "call_001",
      "status": "in_progress"
    }
  }
}

// completed
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_abc123def456",
    "update": {
      "sessionUpdate": "tool_call_update",
      "toolCallId": "call_001",
      "status": "completed",
      "content": [
        {
          "type": "content",
          "content": {
            "type": "text",
            "text": "Analysis complete: No syntax errors found"
          }
        }
      ]
    }
  }
}
```

## အဆင့် ၆: Continue Conversation

Tool result ကို LLM သို့ ပြန်ပို့ပြီး cycle ဆက်လက်ပါသည်။ LLM က tool call ထပ်မတောင်းပါက turn ပြီးဆုံးပါသည်။

## Stop Reasons

| Reason | ရှင်းလင်းချက် |
|--------|--------------|
| `end_turn` | LLM က tool ထပ်မတောင်းဘဲ response ပြီးသည် |
| `max_tokens` | Token limit ရောက်သည် |
| `max_turn_requests` | Turn တစ်ခုအတွင်း model request limit ရောက်သည် |
| `refusal` | Agent က ငြင်းဆိုသည် |
| `cancelled` | Client က cancel လုပ်သည် |

## Cancellation

Client က `session/cancel` notification ဖြင့် turn ကို ပယ်ဖျက်နိုင်ပါသည်-

```json
{
  "jsonrpc": "2.0",
  "method": "session/cancel",
  "params": {
    "sessionId": "sess_abc123def456"
  }
}
```

Cancellation ပြီးနောက် Agent က `cancelled` stop reason ဖြင့် response ပြန်ပါ-

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "stopReason": "cancelled"
  }
}
```

## အပြည့်အစုံ ဥပမာ

```
Client                              Agent
  │                                   │
  │── session/prompt ───────────────>│
  │   "Fix the bug in main.py"       │
  │                                   │
  │<── session/update ───────────────│
  │   (plan: "1. Read file,          │
  │    2. Find bug, 3. Fix it")       │
  │                                   │
  │<── session/update ───────────────│
  │   (agent_message_chunk:           │
  │    "I'll analyze the code...")    │
  │                                   │
  │<── session/update ───────────────│
  │   (tool_call: read file)          │
  │                                   │
  │<── session/update ───────────────│
  │   (tool_call_update: completed)   │
  │                                   │
  │<── session/update ───────────────│
  │   (tool_call: edit file)          │
  │                                   │
  │<── session/update ───────────────│
  │   (tool_call_update: completed)   │
  │                                   │
  │<── session/update ───────────────│
  │   (agent_message_chunk:           │
  │    "Fixed! Changed line 42.")     │
  │                                   │
  │<── session/prompt response ──────│
  │   (stopReason: end_turn)          │
  │                                   │
```

## နောက်တစ်ဆင့်

- [Content Types - အကြောင်းအရာ အမျိုးအစားများ](09-content-types.md) ကို ဆက်လေ့လာပါ
