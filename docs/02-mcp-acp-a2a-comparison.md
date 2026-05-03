# ၂။ MCP, A2A, ACP ခွဲခြားနားလည်ခြင်း

## AI Agent Protocol သုံးခု

AI Agent နယ်ပယ်တွင် protocol အဓိက သုံးခု ရှိပါသည်။ တစ်ခုစီ၏ ရည်ရွယ်ချက်ကို နားလည်ရန် အရေးကြီးပါသည်။

## ၁. MCP (Model Context Protocol)

| အချက် | အသေးစိတ် |
|--------|-----------|
| **ဖန်တီးသူ** | Anthropic |
| **ရည်ရွယ်ချက်** | AI Model များကို External Tools/Data Sources များနှင့် ချိတ်ဆက်ပေးခြင်း |
| **ဆက်သွယ်ရေး** | JSON-RPC 2.0 |
| **အဓိက အသုံး** | LLM ကို tool များ ခေါ်သုံးနိုင်စေခြင်း |

**MCP ဆိုတာ**: AI Model ကို "ဘာတွေ လုပ်နိုင်မလဲ" ဆိုတာကို ချိတ်ဆက်ပေးသော protocol။

```
User → LLM → MCP Server (tools, data)
```

## ၂. A2A (Agent-to-Agent Protocol)

| အချက် | အသေးစိတ် |
|--------|-----------|
| **ဖန်တီးသူ** | Google |
| **ရည်ရွယ်ချက်** | Agent များ အချင်းချင်း ဆက်သွယ်ပြီး လုပ်ငန်းများ ပူးပေါင်းလုပ်ဆောင်ခြင်း |
| **ဆက်သွယ်ရေး** | HTTP/REST |
| **အဓိက အသုံး** | Agent တစ်ခုက အခြား Agent တစ်ခုထံ task ပို့ခြင်း |

**A2A ဆိုတာ**: Agent များ အချင်းချင်း "စကားပြော" နိုင်စေသော protocol။

```
Agent A ←→ Agent B ←→ Agent C
```

## ၃. ACP (Agent Client Protocol)

| အချက် | အသေးစိတ် |
|--------|-----------|
| **ဖန်တီးသူ** | Zed (ACP Working Group) |
| **ရည်ရွယ်ချက်** | Code Editor များနှင့် Coding Agent များကြား ဆက်သွယ်ခြင်း |
| **ဆက်သွယ်ရေး** | JSON-RPC 2.0 (stdio) |
| **အဓိက အသုံး** | Editor က Agent ကို control လုပ်ခြင်း |

**ACP ဆိုတာ**: Editor နှင့် AI Coding Agent ကြား "ဘာသာစကား" တစ်ခု။

```
Code Editor ←(ACP)→ AI Agent
```

## နှိုင်းယှဉ်ချက် ဇယား

| အချက် | MCP | A2A | ACP |
|--------|-----|-----|-----|
| **ရည်ရွယ်ချက်** | Model ↔ Tools | Agent ↔ Agent | Editor ↔ Agent |
| **ပုံစံ** | Client-Server | Peer-to-Peer | Client-Server |
| **Protocol** | JSON-RPC 2.0 | HTTP/REST | JSON-RPC 2.0 |
| **Transport** | stdio, HTTP, SSE | HTTP | stdio |
| **အဓိက Feature** | Tool/Resource sharing | Task delegation | Code editing workflow |
| **ဥပမာ** | LLM ကို DB query ခိုင်းခြင်း | Research Agent → Writer Agent | Editor က Agent ကို code fix ခိုင်းခြင်း |

## ဘယ်အခါ ဘာသုံးမလဲ

```
🔍 AI Model ကို external tool/data ချိတ်ဆက်ချင်ရင် → MCP

🤝 Agent တစ်ခုနဲ့ တစ်ခု ပူးပေါင်းလုပ်ဆောင်ချင်ရင် → A2A

💻 Code Editor ကနေ AI Agent ကို control လုပ်ချင်ရင် → ACP
```

## Protocol များ ပေါင်းစပ် အသုံးပြုခြင်း

Protocol များသည် တစ်ခုနှင့်တစ်ခု ပြိုင်ဆိုင်သော မဟုတ်ဘဲ **ပေါင်းစပ်** အသုံးပြုနိုင်ပါသည်-

```
┌─────────────┐
│ Code Editor  │ (Zed, Cursor, etc.)
│   (ACP)     │
└──────┬──────┘
       │ ACP
       ▼
┌─────────────┐
│ Coding Agent │ (Gemini CLI, etc.)
│   (MCP)     │
└──────┬──────┘
       │ MCP
       ▼
┌─────────────┐
│ MCP Servers  │ (Filesystem, DB, API, etc.)
└─────────────┘
```

## နောက်တစ်ဆင့်

- [ပတ်ဝန်းကျင် ပြင်ဆင်ခြင်း](03-setup-environment.md) သို့ ဆက်သွားပါ
