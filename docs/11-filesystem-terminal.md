# ၁၁။ File System နှင့် Terminal

## File System Methods

Agent က Client ၏ file system ကို access လုပ်နိုင်ပါသည်။ Client က `fs` capabilities ပံ့ပိုးပါက-

### ဖိုင်ဖတ်ခြင်း (fs/read_text_file)

Agent က Client ထံ ဖိုင်ဖတ်ရန် တောင်းဆိုနိုင်ပါသည်-

```json
// Agent → Client
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "fs/read_text_file",
  "params": {
    "path": "/home/user/project/src/main.py"
  }
}
```

Response:
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": "def process_data(items):\n    for item in items:\n        print(item)"
  }
}
```

### ဖိုင်ရေးခြင်း (fs/write_text_file)

Agent က Client ထံ ဖိုင်ရေးရန် တောင်းဆိုနိုင်ပါသည်-

```json
// Agent → Client
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "fs/write_text_file",
  "params": {
    "path": "/home/user/project/src/config.json",
    "content": "{\n  \"debug\": true\n}"
  }
}
```

Response:
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {}
}
```

## Terminal Methods

Agent က Client ၏ terminal ကို စီမံခန့်ခွဲနိုင်ပါသည်။ Client က `terminal` capability ပံ့ပိုးပါက-

### Terminal ဖန်တီးခြင်း (terminal/create)

```json
// Agent → Client
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "terminal/create",
  "params": {
    "command": "python",
    "args": ["-m", "pytest", "tests/"],
    "cwd": "/home/user/project"
  }
}
```

Response:
```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "result": {
    "terminalId": "term_xyz789"
  }
}
```

### Terminal Output ယူခြင်း (terminal/output)

```json
// Agent → Client
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "terminal/output",
  "params": {
    "terminalId": "term_xyz789"
  }
}
```

Response:
```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "result": {
    "output": "========================= 5 passed in 0.12s =========================",
    "exitCode": 0
  }
}
```

### Terminal Exit စောင့်ခြင်း (terminal/wait_for_exit)

```json
// Agent → Client
{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "terminal/wait_for_exit",
  "params": {
    "terminalId": "term_xyz789"
  }
}
```

### Terminal လွှတ်ခြင်း (terminal/release)

```json
// Agent → Client
{
  "jsonrpc": "2.0",
  "id": 8,
  "method": "terminal/release",
  "params": {
    "terminalId": "term_xyz789"
  }
}
```

### Terminal Process သတ်ခြင်း (terminal/kill)

```json
// Agent → Client
{
  "jsonrpc": "2.0",
  "id": 9,
  "method": "terminal/kill",
  "params": {
    "terminalId": "term_xyz789"
  }
}
```

## Tool Calls တွင် Terminal ထည့်ခြင်း

Tool call တစ်ခုတွင် terminal output ကို embedded အဖြစ် ထည့်နိုင်ပါသည်-

```json
{
  "jsonrpc": "2.0",
  "method": "session/update",
  "params": {
    "sessionId": "sess_abc123def456",
    "update": {
      "sessionUpdate": "tool_call_update",
      "toolCallId": "call_002",
      "status": "completed",
      "content": [
        {
          "type": "terminal",
          "terminalId": "term_xyz789"
        }
      ]
    }
  }
}
```

Terminal ကို tool call တွင် embedded လုပ်ပါက Client က live output ကို ပြသပါမည်။ Terminal ကို release ပြီးနောက်လည်း output ကို ဆက်ပြသပါမည်။

## Capability စစ်ဆေးခြင်း

Method မခေါ်မီ capability ကို စစ်ဆေးပါ-

```typescript
// Client capabilities စစ်ဆေးခြင်း
if (clientCapabilities.fs?.readTextFile) {
  // fs/read_text_file ကို သုံးနိုင်သည်
}

if (clientCapabilities.terminal) {
  // terminal/* methods ကို သုံးနိုင်သည်
}
```

## လုံခြုံရေး အကြံပြုချက်များ

1. **Path validation** - ဖိုင်လမ်းကြောင်းများကို အမြဲ validate လုပ်ပါ
2. **Sandbox** - Terminal commands များကို sandbox environment တွင် run ပါ
3. **Permission** - ထိခိုက်လွယ်သော operations များအတွက် permission အမြဲတောင်းပါ
4. **Absolute paths** - ဖိုင်လမ်းကြောင်းများ အားလုံး absolute path ဖြစ်ရပါမည်

## နောက်တစ်ဆင့်

- [Extensibility - ထပ်တိုးခြင်း](12-extensibility.md) ကို ဆက်လေ့လာပါ
