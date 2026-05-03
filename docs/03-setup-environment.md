# ၃။ ပတ်ဝန်းကျင် ပြင်ဆင်ခြင်း

## လိုအပ်သော အရာများ

ACP ဖြင့် စတင် လေ့လာရန်-

| အရာ | ဗားရှင်း | ရှင်းလင်းချက် |
|-----|----------|--------------|
| Node.js | v18+ | TypeScript/JavaScript runtime |
| Python | 3.10+ | Python SDK အတွက် |
| Rust | 1.70+ | Rust SDK အတွက် |
| Git | 任意 | Repository စီမံခန့်ခွဲရန် |

## Node.js ထည့်သွင်းခြင်း (TypeScript အတွက်)

```bash
# macOS / Linux
curl -fsSL https://fnm.vercel.app/install | bash
fnm install --lts

# Windows (PowerShell)
winget install Schniz.fnm
fnm install --lts

# စစ်ဆေးခြင်း
node --version  # v22.x.x ကျော် ဖြစ်သင့်သည်
npm --version
```

## Python ထည့်သွင်းခြင်း

```bash
# Python ထည့်သွင်းပြီးပါက
python --version  # 3.10+ ဖြစ်သင့်သည်

# Virtual environment ဖန်တီးခြင်း
python -m venv acp-env
source acp-env/bin/activate  # Linux/macOS
# acp-env\Scripts\activate   # Windows
```

## Rust ထည့်သွင်းခြင်း

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustc --version  # 1.70+ ဖြစ်သင့်သည်
```

## ACP SDK ထည့်သွင်းခြင်း

### TypeScript

```bash
mkdir my-acp-project && cd my-acp-project
npm init -y
npm install @agentclientprotocol/sdk
npm install -D typescript @types/node tsx
npx tsc --init
```

`tsconfig.json` ပြင်ဆင်ခြင်း:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "strict": true,
    "esModuleInterop": true,
    "outDir": "./dist",
    "rootDir": "./src"
  }
}
```

### Python

```bash
pip install agent-client-protocol
```

### Rust

```bash
cargo new my-acp-project
cd my-acp-project
# Cargo.toml တွင် ထည့်ပါ:
# [dependencies]
# agent-client-protocol = "0.4"
```

## ACP Client (Editor) ထည့်သွင်းခြင်း

ACP Agent များကို စမ်းသပ်ရန် ACP Client တစ်ခု လိုအပ်ပါသည်-

### Zed Editor (အကြံပြုထားသော)

```bash
# macOS
brew install --cask zed

# Linux
curl -f https://zed.dev/install.sh | sh

# Windows
winget install ZedIndustries.Zed
```

Zed တွင် ACP Agent ထည့်သွင်းခြင်း:
```json
// ~/.config/zed/settings.json
{
  "agent": {
    "default_model": "gemini-2.5-pro",
    "versions": {
      "ACP": {
        "path": "/path/to/your/agent",
        "args": ["--acp"]
      }
    }
  }
}
```

### Gemini CLI (Agent အဖြစ်)

```bash
npm install -g @anthropic-ai/claude-code
# သို့မဟုတ်
npm install -g @google/gemini-cli
```

## ပထမ ACP Connection စမ်းသပ်ခြင်း

Terminal ၌ ဤ command ကို run ပါ-

```bash
# TypeScript project ထဲတွင်
echo '{"jsonrpc":"2.0","id":0,"method":"initialize","params":{"protocolVersion":1,"clientCapabilities":{},"clientInfo":{"name":"test","version":"1.0.0"}}}' | npx tsx src/agent.ts
```

ဤ command သည် ACP Agent ထံ `initialize` request ပို့ပြီး response ကို ပြန်ရရှိမည် ဖြစ်ပါသည်။

## နောက်တစ်ဆင့်

- [JSON-RPC 2.0 အခြေခံ](04-jsonrpc-basics.md) ကို ဆက်လေ့လာပါ
