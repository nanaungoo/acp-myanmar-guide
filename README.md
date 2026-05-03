# 🤖 Agent Client Protocol (ACP) - မြန်မာဘာသာ သင်ခန်းစာ

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![ACP Version](https://img.shields.io/badge/ACP-v0.4.6-green.svg)](https://agentclientprotocol.com)

> Code Editor များနှင့် AI Coding Agent များကြား ဆက်သွယ်ရေးကို စံချိန်စံညွှန်းဖြစ်စေသော ပရိုတိုကော

---

## 📖 မာတိကာ

### အပိုင်း (၁) - အခြေခံ
- [၁။ ACP ဆိုတာဘာလဲ](docs/01-what-is-acp.md)
- [၂။ MCP, A2A, ACP ခွဲခြားနားလည်ခြင်း](docs/02-mcp-acp-a2a-comparison.md)
- [၃။ ပတ်ဝန်းကျင် ပြင်ဆင်ခြင်း](docs/03-setup-environment.md)
- [၄။ JSON-RPC 2.0 အခြေခံ](docs/04-jsonrpc-basics.md)

### အပိုင်း (၂) - ပရိုတိုကော အသေးစိတ်
- [၅။ ACP ဆက်သွယ်ရေး ပုံစံ](docs/05-communication-model.md)
- [၆။ Initialization - စတင်ခြင်း](docs/06-initialization.md)
- [�၇။ Session စီမံခန့်ခွဲခြင်း](docs/07-session-management.md)
- [၈။ Prompt Turn - စကားဝိုင်းစီးဆင်းပုံ](docs/08-prompt-turn.md)
- [၉။ Content Types - အကြောင်းအရာ အမျိုးအစားများ](docs/09-content-types.md)
- [၁၀။ Tool Calls - Tool ခေါ်သုံးခြင်း](docs/10-tool-calls.md)
- [၁၁။ File System နှင့် Terminal](docs/11-filesystem-terminal.md)
- [၁၂။ Extensibility - ထပ်တိုးခြင်း](docs/12-extensibility.md)

### အပိုင်း (၃) - လက်တွေ့ ကုဒ်ရေးခြင်း
- [၁၃။ TypeScript Agent ရေးခြင်း](docs/13-typescript-agent.md)
- [၁၄။ TypeScript Client ရေးခြင်း](docs/14-typescript-client.md)
- [၁၅။ Python Agent ရေးခြင်း](docs/15-python-agent.md)
- [၁၆။ Rust Agent ရေးခြင်း](docs/16-rust-agent.md)

### အပိုင်း (၄) - အဆင့်မြင့်
- [၁�။ MCP Server ချိတ်ဆက်ခြင်း](docs/17-mcp-integration.md)
- [၁၈။ Custom Extensions ရေးခြင်း](docs/18-custom-extensions.md)
- [၁၉။ Session Persistence နှင့် Resume](docs/19-session-persistence.md)
- [၂၀။ Production Deployment](docs/20-production-deployment.md)

### အပိုင်း (၅) - အသုံးချခြင်း
- [၂၁။ ACP Ecosystem မှ Agent များ](docs/21-ecosystem-agents.md)
- [၂၂။ ACP vs MCP vs A2A နှိုင်းယှဉ်ခြင်း](docs/22-protocol-comparison.md)
- [၂၃။ အမေးများသော မေးခွန်းများ (FAQ)](docs/23-faq.md)

---

## 🚀 အမြန်စတင်ခြင်း

```bash
# TypeScript
npm install @agentclientprotocol/sdk

# Python
pip install agent-client-protocol

# Rust
cargo add agent-client-protocol
```

## 📁 ဥပမာ ကုဒ်များ

| ဘာသာစကား | Agent | Client |
|-----------|-------|--------|
| TypeScript | [examples/typescript/agent.ts](examples/typescript/agent.ts) | [examples/typescript/client.ts](examples/typescript/client.ts) |
| Python | [examples/python/agent.py](examples/python/agent.py) | [examples/python/client.py](examples/python/client.py) |
| Rust | [examples/rust/agent.rs](examples/rust/agent.rs) | [examples/rust/client.rs](examples/rust/client.rs) |

---

## 📜 လိုင်စင်

Apache License 2.0

## 🔗 အချက်အလက် ရင်းမြစ်များ

- [ACP တရားဝင် စာရွက်စာတမ်း](https://agentclientprotocol.com)
- [GitHub Repository](https://github.com/agentclientprotocol/agent-client-protocol)
- [JSON-RPC 2.0 Specification](https://www.jsonrpc.org/specification)
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io)
