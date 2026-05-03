# ၅။ ACP ဆက်သွယ်ရေး ပုံစံ

## ဆက်သွယ်ရေး ပုံစံ (Communication Model)

ACP သည် [JSON-RPC 2.0](https://www.jsonrpc.org/specification) ကို အခြေခံပြီး message အမျိုးအစား နှစ်မျိုး အသုံးပြုပါသည်-

1. **Methods**: Request-response pair - အဖြေ မျှော်လင့်ထားသော
2. **Notifications**: တစ်ဖက်သတ် မက်ဆေ့ချ် - အဖြေ မလိုအပ်

## မက်ဆေ့ချ် စီးဆင်းပုံ (Message Flow)

ACP Session တစ်ခု၏ ပုံမှန် စီးဆင်းပုံ-

```
┌─────────────────────────────────────────────────────────────┐
│ Phase 1: Initialization (စတင်ခြင်း)                         │
│                                                             │
│   Client                              Agent                 │
│     │                                   │                   │
│     │──── initialize ─────────────────>│                   │
│     │     (protocolVersion,            │                   │
│     │      clientCapabilities)         │                   │
│     │                                   │                   │
│     │<─── initialize response ─────────│                   │
│     │     (protocolVersion,            │                   │
│     │      agentCapabilities)          │                   │
│     │                                   │                   │
│     │──── authenticate (optional) ────>│                   │
│     │                                   │                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Phase 2: Session Setup (Session ပြင်ဆင်ခြင်း)                │
│                                                             │
│   Client                              Agent                 │
│     │                                   │                   │
│     │──── session/new ────────────────>│                   │
│     │     (cwd, mcpServers)            │                   │
│     │                                   │                   │
│     │<─── session/new response ────────│                   │
│     │     (sessionId)                  │                   │
│     │                                   │                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Phase 3: Prompt Turn (စကားဝိုင်းလည်ပတ်ခြင်း)                 │
│                                                             │
│   Client                              Agent                 │
│     │                                   │                   │
│     │──── session/prompt ─────────────>│                   │
│     │     (user message)               │                   │
│     │                                   │                   │
│     │<─── session/update ──────────────│                   │
│     │     (plan)                        │                   │
│     │                                   │                   │
│     │<─── session/update ──────────────│                   │
│     │     (agent_message_chunk)         │                   │
│     │                                   │                   │
│     │<─── session/update ──────────────│                   │
│     │     (tool_call)                   │                   │
│     │                                   │                   │
│     │<─── session/request_permission ──│                   │
│     │     (if needed)                   │                   │
│     │──── permission response ────────>│                   │
│     │                                   │                   │
│     │<─── session/update ──────────────│                   │
│     │     (tool_call_update: completed) │                   │
│     │                                   │                   │
│     │<─── session/prompt response ─────│                   │
│     │     (stopReason)                  │                   │
│     │                                   │                   │
└─────────────────────────────────────────────────────────────┘
```

## Agent မှ ခေါ်နိုင်သော Methods

### Baseline Methods (အခြေခံ)

| Method | ရှင်းလင်းချက် |
|--------|--------------|
| `initialize` | Version ညှိနှိုင်းခြင်း၊ Capabilities ဖလှယ်ခြင်း |
| `authenticate` | Agent တွင် အထောက်အထား စစ်ဆေးခြင်း (လိုအပ်ပါက) |
| `session/new` | Session အသစ် ဖန်တီးခြင်း |
| `session/prompt` | User message ပို့ခြင်း |

### Optional Methods (ရွေးချယ်ခွင့်ရှိသော)

| Method | ရှင်းလင်းချက် |
|--------|--------------|
| `session/load` | Session ဟောင်း ပြန်ဖွင့်ခြင်း |
| `session/resume` | Session ပြန်ဆက်ခြင်း (history replay မပါ) |
| `session/close` | Session ပိတ်ခြင်း |
| `session/set_mode` | Agent operating mode ပြောင်းခြင်း |

### Notifications (အကြောင်းကြားချက်များ)

| Method | ရှင်းလင်းချက် |
|--------|--------------|
| `session/cancel` | လက်ရှိ operation ပယ်ဖျက်ခြင်း |

## Client မှ ခေါ်နိုင်သော Methods

### Baseline Methods

| Method | ရှင်းလင်းချက် |
|--------|--------------|
| `session/request_permission` | Tool call အတွက် ခွင့်ပြုချက် တောင်းခြင်း |

### Optional Methods

| Method | ရှင်းလင်းချက် | Capability |
|--------|--------------|-----------|
| `fs/read_text_file` | ဖိုင်ဖတ်ခြင်း | `fs.readTextFile` |
| `fs/write_text_file` | ဖိုင်ရေးခြင်း | `fs.writeTextFile` |
| `terminal/create` | Terminal ဖန်တီးခြင်း | `terminal` |
| `terminal/output` | Terminal output ယူခြင်း | `terminal` |
| `terminal/release` | Terminal လွှတ်ခြင်း | `terminal` |
| `terminal/wait_for_exit` | Terminal exit စောင့်ခြင်း | `terminal` |
| `terminal/kill` | Terminal process သတ်ခြင်း | `terminal` |

### Notifications

| Method | ရှင်းလင်းချက် |
|--------|--------------|
| `session/update` | Session update ပို့ခြင်း (message chunks, tool calls, plans, etc.) |

## အရေးကြီးသော စည်းမျဉ်းများ

1. **File path များ** သည် **absolute path** ဖြစ်ရမည်
2. **Line numbers** များသည် **1-based** ဖြစ်ရမည်
3. Notification များသည် response **မပို့ရ**
4. Request တိုင်းတွင် unique `id` ရှိရမည်
5. Notifications တွင် `id` **မပါရ**

## နောက်တစ်ဆင့်

- [Initialization - စတင်ခြင်း](06-initialization.md) ကို ဆက်လေ့လာပါ
