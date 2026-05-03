# ၂၃။ အမေးများသော မေးခွန်းများ (FAQ)

## အထွေထွေ

### Q: ACP ဆိုတာဘာလဲ?

**A:** Agent Client Protocol (ACP) သည် Code Editor များနှင့် AI Coding Agent များကြား ဆက်သွယ်မှုကို စံချိန်စံညွှန်းဖြစ်စေသော ပရိုတိုကော ဖြစ်ပါသည်။ JSON-RPC 2.0 ကို အခြေခံပြီး stdio transport ကို အသုံးပြုပါသည်။

### Q: MCP နှင့် ACP ဘာကွာသလဲ?

**A:** 
- **MCP** သည် LLM ကို tools/data ချိတ်ဆက်ပေးသော protocol
- **ACP** သည် Editor ကို AI Agent ချိတ်ဆက်ပေးသော protocol
- ACP agent က MCP server များကို ချိတ်ဆက်နိုင်ပါသည်

### Q: ACP ကို ဘယ် editor များတွင် သုံးနိုင်သလဲ?

**A:** Zed, Cursor, Helix, Sublime Text, Neovim, VS Code တို့တွင် သုံးနိုင်ပါသည်။

### Q: ACP ကို ဘယ် agent များတွင် သုံးနိုင်သလဲ?

**A:** Gemini CLI, GitHub Copilot, Claude Agent, Codex CLI, Cursor, Junie, Cline, Goose, OpenHands နှင့် အခြား agent ပေါင်း ၃၀+ ကျော်တွင် သုံးနိုင်ပါသည်။

## Technical

### Q: ACP က ဘယ် transport ကို သုံးသလဲ?

**A:** ACP သည် **stdio** (standard input/output) ကို transport အဖြစ် အသုံးပြုပါသည်။ Agent သည် Client ၏ subprocess အဖြစ် run ပါသည်။

### Q: Protocol version ဘယ်လို ညှိနှိုင်းသလဲ?

**A:** Client က ၎င်း ပံ့ပိုးသော နောက်ဆုံး version ကို `initialize` request တွင် ပို့ပါသည်။ Agent က version ကို ပံ့ပိုးပါက တူညီသော version ကို response တွင် ပြန်ပါသည်။

### Q: Session ဆိုတာဘာလဲ?

**A:** Session ဆိုတာ Client နှင့် Agent ကြား စကားဝိုင်းတစ်ခု ဖြစ်ပါသည်။ Session တစ်ခုစီတွင် ၎င်း၏ context, history, state ရှိပါသည်။

### Q: MCP server ကို ACP မှတဆင့် ဘယ်လို ချိတ်ဆက်သလဲ?

**A:** `session/new` request ၏ `mcpServers` parameter တွင် MCP server configuration များ ထည့်ပါသည်။ Agent က session setup အတွင်း MCP servers များကို ချိတ်ဆက်ပါသည်။

### Q: Tool calls ဆိုတာဘာလဲ?

**A:** Tool calls ဆိုတာ LLM က prompt turn အတွင်း Agent ကို လုပ်ဆောင်ခိုင်းသော actions များ ဖြစ်ပါသည်။ ဖိုင်ဖတ်ခြင်း, ကုဒ် run ခြင်း, API ခေါ်ခြင်း စသည်တို့ ပါဝင်ပါသည်။

### Q: Permission request ဆိုတာဘာလဲ?

**A:** Agent က tool call မလုပ်မီ user ထံ ခွင့်ပြုချက် တောင်းခြင်း ဖြစ်ပါသည်။ User က allow/reject ရွေးချယ်နိုင်ပါသည်။

## Development

### Q: ACP Agent ရေးရန် ဘယ်ဘာသာစကားကို သုံးသင့်သလဲ?

**A:** TypeScript (အကြံပြုထား), Python, Rust, Kotlin, Java တို့ကို သုံးနိုင်ပါသည်။ TypeScript SDK သည် documentation အပြည့်စုံဆုံးဖြစ်ပါသည်။

### Q: ACP Agent ကို ဘယ်လို စမ်းသပ်သလဲ?

**A:** 
1. Agent ကို run ပါ
2. Zed သို့မဟုတ် Cursor တွင် ACP agent အဖြစ် configure ပါ
3. Editor မှ agent ကို စမ်းသပ်ပါ

### Q: Custom extension ဘယ်လို ရေးသလဲ?

**A:** 
1. Method အမည် `_` prefix ဖြင့် စတင်ပါ
2. `_meta` field ဖြင့် capability ကြေညာပါ
3. Initialize တွင် capability check ပါ

### Q: Session persistence ဘယ်လို လုပ်သလဲ?

**A:** Agent က `loadSession` capability ကြေညာပြီး session history ကို file/database တွင် သိမ်းဆည်းပါ။ `session/load` ဖြင့် history replay လုပ်နိုင်ပါသည်။

## Troubleshooting

### Q: Agent က initialize response မပြန်ဘူး

**A:** 
- Agent process ကို စစ်ဆေးပါ (stderr output)
- JSON-RPC message format ကို စစ်ဆေးပါ
- Protocol version ကို စစ်ဆေးပါ

### Q: Tool call က permission မတောင်းဘူး

**A:** 
- Agent က permission request ကို support လုပ်မလုပ် စစ်ဆေးပါ
- Client က `sessionRequestPermission` handler ရှိမရှိ စစ်ဆေးပါ

### Q: MCP server ချိတ်ဆက်မရဘူး

**A:** 
- Agent က MCP capability ပံ့ပိုးမပံ့ပိုး စစ်ဆေးပါ
- MCP server path ကို စစ်ဆေးပါ
- Environment variables ကို စစ်ဆေးပါ

### Q: Session load မရဘူး

**A:** 
- Agent က `loadSession` capability ကြေညာမကြေညာ စစ်ဆေးပါ
- Session ID ကို စစ်ဆေးပါ
- Session data ကို စစ်ဆေးပါ

## နောက်ထပ် အကူအညီ

- [ACP Documentation](https://agentclientprotocol.com)
- [GitHub Discussions](https://github.com/agentclientprotocol/agent-client-protocol/discussions)
- [Discord Community](https://discord.com/invite/clawd)
