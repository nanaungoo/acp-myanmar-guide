# ACP Learning Guide - မြန်မာဘာသာ

## စီမံကိန်း ဖွဲ့စည်းပုံ

```
acp-myanmar-guide/
├── README.md                          # မာတိကာ
├── LICENSE                            # Apache 2.0
├── docs/
│   ├── 01-what-is-acp.md             # ACP ဆိုတာဘာလဲ
│   ├── 02-mcp-acp-a2a-comparison.md  # Protocol နှိုင်းယှဉ်ချက်
│   ├── 03-setup-environment.md       # ပတ်ဝန်းကျင် ပြင်ဆင်ခြင်း
│   ├── 04-jsonrpc-basics.md          # JSON-RPC 2.0
│   ├── 05-communication-model.md     # ဆက်သွယ်ရေး ပုံစံ
│   ├── 06-initialization.md          # Initialization
│   ├── 07-session-management.md      # Session စီမံခန့်ခွဲခြင်း
│   ├── 08-prompt-turn.md             # Prompt Turn
│   ├── 09-content-types.md           # Content Types
│   ├── 10-tool-calls.md              # Tool Calls
│   ├── 11-filesystem-terminal.md     # File System & Terminal
│   ├── 12-extensibility.md           # Extensibility
│   ├── 13-typescript-agent.md        # TypeScript Agent
│   ├── 14-typescript-client.md       # TypeScript Client
│   ├── 15-python-agent.md            # Python Agent
│   ├── 16-rust-agent.md              # Rust Agent
│   ├── 17-mcp-integration.md         # MCP Integration
│   ├── 18-custom-extensions.md       # Custom Extensions
│   ├── 19-session-persistence.md     # Session Persistence
│   ├── 20-production-deployment.md   # Production Deployment
│   ├── 21-ecosystem-agents.md        # Ecosystem Agents
│   ├── 22-protocol-comparison.md     # Protocol Comparison
│   └── 23-faq.md                     # FAQ
├── examples/
│   ├── typescript/
│   │   ├── agent.ts                  # TypeScript Agent ဥပမာ
│   │   └── client.ts                 # TypeScript Client ဥပမာ
│   ├── python/
│   │   ├── agent.py                  # Python Agent ဥပမာ
│   │   └── client.py                 # Python Client ဥပမာ
│   └── rust/
│       ├── agent.rs                  # Rust Agent ဥပမာ
│       └── client.rs                 # Rust Client ဥပမာ
└── assets/
    └── diagrams/                     # ပုံများ
```

## သင်ခန်းစာ အဆင့်များ

### အဆင့် ၁: အခြေခံ (Beginner)
- 01-04: ACP အကြောင်း, Protocol နှိုင်းယှဉ်ချက်, Environment setup, JSON-RPC

### အဆင့် ၂: ပရိုတိုကော (Intermediate)
- 05-12: Communication model, Initialization, Session, Prompt Turn, Content, Tools, Extensions

### အဆင့် ၃: လက်တွေ့ (Advanced)
- 13-16: TypeScript/Python/Rust Agent & Client ရေးခြင်း

### အဆင့် ၄: အဆင့်မြင့် (Expert)
- 17-20: MCP Integration, Custom Extensions, Session Persistence, Production

### အဆင့် ၅: အသုံးချခြင်း (Master)
- 21-23: Ecosystem, Protocol Comparison, FAQ
