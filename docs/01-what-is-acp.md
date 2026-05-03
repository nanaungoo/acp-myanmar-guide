# ၁။ ACP (Agent Client Protocol) ဆိုတာဘာလဲ

## အကျဉ်းချုပ်

**Agent Client Protocol (ACP)** သည် **Code Editor** များ (IDE, Text Editor) နှင့် **AI Coding Agent** များ (Generative AI သုံး၍ ကုဒ်ကို အလိုအလျောက် ပြင်ဆင်ပေးသော ပရိုဂရမ်များ) ကြား ဆက်သွယ်မှုကို **စံချိန်စံညွှန်း** ဖြစ်စေသော ပရိုတိုကော ဖြစ်ပါသည်။

## ဘာကြောင့် ACP လိုအပ်သလဲ

ယခင်က AI Coding Agent တစ်ခုစီသည် ၎င်းတို့၏ ကိုယ်ပိုင် ဆက်သွယ်ရေး ပုံစံရှိကြပါသည်။ ဥပမာ-

- **Gemini CLI** သည် ၎င်း၏ ကိုယ်ပိုင် integration protocol ရှိသည်
- **Claude Code** သည် ၎င်း၏ ကိုယ်ပိုင် နည်းလမ်းဖြင့် ဆက်သွယ်သည်
- **Cursor** သည် ၎င်း၏ ကိုယ်ပိုင် agent protocol ရှိသည်

ဤသို့ဖြစ်နေခြင်းကြောင့်-

```
❌ Agent တစ်ခု ပြောင်းလျှင် Editor integration အသစ် ပြန်ရေးရသည်
❌ Editor တစ်ခု ပြောင်းလျှင် Agent integration အသစ် ပြန်ရေးရသည်
❌ N agents × M editors = N×M integrations လိုအပ်သည်
```

ACP ဖြင့်-

```
✅ Agent တစ်ခုစီသည် ACP protocol ကို implement လုပ်ရုံသာ
✅ Editor တစ်ခုစီသည် ACP protocol ကို implement လုပ်ရုံသာ
✅ N + M integrations သာ လိုအပ်သည်
```

## ACP ၏ အဓိက အယူအဆများ

### Agent (Agent ဆိုတာ)
- Generative AI သုံး၍ ကုဒ်ကို **အလိုအလျောက် ပြင်ဆင်ပေးသော** ပရိုဂရမ်
- ဥပမာ: Gemini CLI, Claude Code, GitHub Copilot CLI
- Agent သည် Client ၏ **subprocess** အဖြစ် အများအားဖြင့် run သည်

### Client (Client ဆိုတာ)
- User နှင့် Agent ကြား **interface** ပေးသော ပရိုဂရမ်
- ဥပမာ: Zed Editor, Helix Editor, Sublime Text
- Client သည် **ပတ်ဝန်းကျင်ကို စီမံခန့်ခွဲပြီး** user interaction ကို ကိုင်တွယ်သည်

### JSON-RPC 2.0
- ACP သည် [JSON-RPC 2.0](https://www.jsonrpc.org/specification) ကို အခြေခံထားသည်
- **Methods**: Request-response pair (အဖြေ မျှော်လင့်ထားသော)
- **Notifications**: တစ်ဖက်သတ် မက်ဆေ့ချ် (အဖြေ မလိုအပ်)

### Session (Session ဆိုတာ)
- Client နှင့် Agent ကြား **စကားဝိုင်းတစ်ခု** ကို ကိုယ်စားပြုသည်
- Session တစ်ခုစီတွင် ၎င်း၏ ကိုယ်ပိုင် context, history, state ရှိသည်

## ACP ၏ ဆက်သွယ်ရေး ပုံစံ

```
┌──────────┐                    ┌──────────┐
│          │  initialize        │          │
│          │ ─────────────────> │          │
│          │                    │          │
│          │  session/new       │          │
│  Client  │ ─────────────────> │  Agent   │
│          │                    │          │
│          │  session/prompt    │          │
│          │ ─────────────────> │          │
│          │                    │          │
│          │  session/update    │          │
│          │ <───────────────── │          │
│          │  (notifications)   │          │
│          │                    │          │
└──────────┘                    └──────────┘
```

## ACP ကို ဘယ်သူတွေ သုံးသလဲ

ACP ကို **Zed** အဖွဲ့မှ စတင်ဖန်တီးခဲ့ပြီး ယခုအခါ agent ပေါင်း ၃၀+ ကျော်က ပံ့ပိုးထားပါသည်-

- **Gemini CLI** (Google)
- **GitHub Copilot** (Microsoft)
- **Claude Agent** (Anthropic)
- **Cursor** (Cursor Inc.)
- **Junie** (JetBrains)
- **Codex CLI** (OpenAI)
- နှင့် အခြား အများအပြား

## နောက်တစ်ဆင့်

- [MCP, A2A, ACP ခွဲခြားနားလည်ခြင်း](02-mcp-acp-a2a-comparison.md) ဖတ်ပါ
- [ပတ်ဝန်းကျင် ပြင်ဆင်ခြင်း](03-setup-environment.md) လုပ်ပါ
