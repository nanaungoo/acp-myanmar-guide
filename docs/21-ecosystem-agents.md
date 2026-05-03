# ၂၁။ ACP Ecosystem မှ Agent များ

## ACP ကို ပံ့ပိုးသော Agent များ

ACP ကို agent ပေါင်း ၃၀+ ကျော်က ပံ့ပိုးထားပါသည်။ အောက်တွင် အဓိက agent များကို ဖော်ပြထားပါသည်။

## Major Agents

### Gemini CLI (Google)

```bash
npm install -g @google/gemini-cli
```

- Google ၏ AI coding agent
- ACP support built-in
- Zed, Cursor နှင့် အခြား editors များတွင် သုံးနိုင်

### GitHub Copilot (Microsoft)

- GitHub ၏ AI assistant
- ACP support public preview တွင် ရှိသည်
- GitHub Copilot CLI မှတဆင့် သုံးနိုင်

### Claude Agent (Anthropic)

- Anthropic ၏ coding agent
- Zed ၏ SDK adapter ဖြင့် ACP သုံးနိုင်
- [claude-agent-acp](https://github.com/zed-industries/claude-agent-acp)

### Codex CLI (OpenAI)

- OpenAI ၏ coding agent
- Zed ၏ adapter ဖြင့် ACP သုံးနိုင်
- [codex-acp](https://github.com/zed-industries/codex-acp)

### Cursor

- AI-native code editor
- Built-in ACP support
- `cursor.com/docs/cli/acp`

### Junie (JetBrains)

- JetBrains ၏ AI coding agent
- IntelliJ, WebStorm နှင့် အခြား JetBrains IDEs တွင် သုံးနိုင်

## ACP Clients (Editors)

| Client | အမျိုးအစား | ACP Support |
|--------|-----------|-------------|
| **Zed** | Code Editor | ✅ Full |
| **Cursor** | AI Editor | ✅ Full |
| **Helix** | Terminal Editor | ✅ Plugin |
| **Sublime Text** | Text Editor | 🔄 Community |
| **Neovim** | Terminal Editor | 🔄 Plugin |
| **VS Code** | Code Editor | 🔄 Extension |

## Agent Features Comparison

| Agent | Code Edit | Terminal | MCP | Session Load | Image |
|-------|-----------|----------|-----|--------------|-------|
| Gemini CLI | ✅ | ✅ | ✅ | ✅ | ✅ |
| GitHub Copilot | ✅ | ✅ | ✅ | ❌ | ❌ |
| Claude Agent | ✅ | ✅ | ✅ | ✅ | ✅ |
| Codex CLI | ✅ | ✅ | ✅ | ❌ | ❌ |
| Cursor | ✅ | ✅ | ✅ | ✅ | ❌ |
| Junie | ✅ | ✅ | ✅ | ❌ | ❌ |

## Community Agents

| Agent | ရှင်းလင်းချက် |
|-------|--------------|
| **Cline** | Open-source AI coding assistant |
| **Goose** | Block ၏ AI agent |
| **OpenHands** | Open-source AI developer |
| **OpenCode** | Terminal-based AI coding |
| **fast-agent** | Fast AI agent framework |
| **Qwen Code** | Alibaba ၏ coding agent |
| **Kimi CLI** | Moonshot AI ၏ CLI agent |
| **Mistral Vibe** | Mistral AI ၏ coding tool |
| **Docker cagent** | Docker ၏ AI agent |
| **Poolside** | AI coding platform |
| **Augment Code** | Enterprise AI coding |
| **Factory Droid** | Factory AI ၏ agent |

## Community Libraries

| ဘာသာစကား | Library | Repository |
|-----------|---------|------------|
| TypeScript | `@agentclientprotocol/sdk` | [github](https://github.com/agentclientprotocol/typescript-sdk) |
| Python | `agent-client-protocol` | [github](https://github.com/agentclientprotocol/python-sdk) |
| Rust | `agent-client-protocol` | [crates.io](https://crates.io/crates/agent-client-protocol) |
| Kotlin | `acp-kotlin` | [github](https://github.com/agentclientprotocol/kotlin-sdk) |
| Java | `java-sdk` | [github](https://github.com/agentclientprotocol/java-sdk) |

## Agent ရွေးချယ်ခြင်း

### ဘယ် Agent ကို သုံးမလဲ

```
🔍 အခမဲ့ သုံးချင်ရင် → Gemini CLI, Cline, OpenHands

💼 Enterprise → GitHub Copilot, Augment Code, Cursor

🧠 Advanced features → Claude Agent, Gemini CLI

⚡ မြန်ချင်ရင် → fast-agent, Qwen Code

🔧 Open-source → Cline, OpenHands, Goose
```

## ACP Support ထည့်သွင်းခြင်း

Agent တစ်ခုတွင် ACP support ထည့်သွင်းလိုပါက-

1. **SDK ရွေးချယ်ခြင်း** - TypeScript, Python, Rust, Kotlin, Java
2. **Initialize handler** ရေးခြင်း
3. **Session handlers** ရေးခြင်း
4. **Prompt handler** ရေးခြင်း
5. **Testing** - Zed, Cursor တွင် စမ်းသပ်ခြင်း

## နောက်တစ်ဆင့်

- [ACP vs MCP vs A2A နှိုင်းယှဉ်ခြင်း](22-protocol-comparison.md) ကို ဆက်လေ့လာပါ
