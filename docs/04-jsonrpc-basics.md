# ၄။ JSON-RPC 2.0 အခြေခံ

## JSON-RPC 2.0 ဆိုတာဘာလဲ

ACP သည် **JSON-RPC 2.0** ကို အခြေခံထားပါသည်။ ထို့ကြောင့် ဤ protocol ကို ဦးစွာ နားလည်ရန် လိုအပ်ပါသည်။

JSON-RPC 2.0 သည် JSON ဖြင့် remote procedure call လုပ်ဆောင်သော protocol ဖြစ်ပါသည်။

## မက်ဆေ့ချ် အမျိုးအစား သုံးမျိုး

### ၁. Request (တောင်းဆိုချက်)

Request တစ်ခုတွင် `id` ပါဝင်ပြီး response တစ်ခုကို မျှော်လင့်ထားပါသည်။

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "session/prompt",
  "params": {
    "sessionId": "sess_abc123",
    "prompt": [
      {
        "type": "text",
        "text": "Hello, Agent!"
      }
    ]
  }
}
```

**အချက်များ:**
- `jsonrpc`: အမြဲတမ်း `"2.0"` ဖြစ်ရမည်
- `id`: Request ကို ခွဲခြားသော unique number သို့မဟုတ် string
- `method`: ခေါ်ဆိုလိုသော method အမည်
- `params`: Method အတွက် parameters (optional)

### ၂. Response (အဖြေ)

Response တွင် request ၏ `id` နှင့် `result` သို့မဟုတ် `error` ပါဝင်ပါသည်။

** 성공 response:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "sessionId": "sess_abc123"
  }
}
```

**Error response:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32600,
    "message": "Invalid Request"
  }
}
```

**Error codes:**
| Code | အဓိပ္ပာယ် |
|------|---------|
| -32700 | Parse error (JSON မှားနေသည်) |
| -32600 | Invalid Request |
| -32601 | Method not found |
| -32602 | Invalid params |
| -32603 | Internal error |

### ၃. Notification (အကြောင်းကြားချက်)

Notification တွင် `id` မပါဝင်ပါ။ တစ်ဖက်သတ် မက်ဆေ့ချ်ဖြစ်ပြီး response မလိုအပ်ပါ။

```json
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_abc123",
    "update": {
      "sessionUpdate": "agent_message_chunk",
      "content": {
        "type": "text",
        "text": "Processing..."
      }
    }
  }
}
```

## ACP တွင် JSON-RPC အသုံးပြုပုံ

```
Client                          Agent
  │                               │
  │  Request (id: 1)              │
  │  method: initialize           │
  │ ─────────────────────────────>│
  │                               │
  │  Response (id: 1)             │
  │  result: {protocolVersion...} │
  │ <─────────────────────────────│
  │                               │
  │  Notification                 │
  │  method: session/update       │
  │ <─────────────────────────────│
  │                               │
  │  Request (id: 2)              │
  │  method: session/prompt       │
  │ ─────────────────────────────>│
  │                               │
  │  Response (id: 2)             │
  │  result: {stopReason...}      │
  │ <─────────────────────────────│
  │                               │
```

## stdio Transport

ACP သည် **stdio** (standard input/output) ကို transport အဖြစ် အသုံးပြုပါသည်-

- Client သည် Agent ကို **subprocess** အဖြစ် run သည်
- Client သည် Agent ၏ **stdin** သို့ JSON-RPC request များ ရေးသည်
- Agent သည် ၎င်း၏ **stdout** မှ JSON-RPC response များ ပြန်ပို့သည်
- တစ်ကြိမ်တွင် မက်ဆေ့ချ် **တစ်ခုတည်း** သာ ပို့သည် (newline-delimited)

```
Client                          Agent (subprocess)
  │                               │
  │  stdin:  {"method":...}\n     │
  │ ─────────────────────────────>│
  │                               │
  │  stdout: {"result":...}\n     │
  │ <─────────────────────────────│
  │                               │
```

## နောက်တစ်ဆင့်

- [ACP ဆက်သွယ်ရေး ပုံစံ](05-communication-model.md) ကို ဆက်လေ့လာပါ
