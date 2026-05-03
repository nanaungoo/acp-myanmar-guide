# ၉။ Content Types - အကြောင်းအရာ အမျိုးအစားများ

## Content Blocks ဆိုတာဘာလဲ

Content blocks ဆိုတာ ACP မှတဆင့် စီးဆင်းသော **ပြသနိုင်သော အချက်အလက်များ** ဖြစ်ပါသည်။ ဤတွင်-

- User prompts (`session/prompt`)
- Agent output (`session/update`)
- Tool call results

တို့၌ ပေါ်လာပါသည်။

## Content Types ငါးမျိုး

### ၁. Text Content (စာသား)

အခြေခံ content type ဖြစ်ပြီး Agent အားလုံးက **မဖြစ်မနေ** ပံ့ပိုးရပါသည်။

```json
{
  "type": "text",
  "text": "What's the weather like today?"
}
```

| Field | အမျိုးအစား | လိုအပ်မှု | ရှင်းလင်းချက် |
|-------|------------|----------|--------------|
| `text` | string | လိုအပ် | ပြသမည့် စာသား |
| `annotations` | object | ရွေးချယ်ခွင့်ရှိ | Metadata (ဘယ်လို ပြသ/သုံးရမလဲ) |

### ၂. Image Content (ရုပ်ပုံ)

ပုံများကို visual context သို့မဟုတ် analysis အတွက် ထည့်နိုင်ပါသည်။

⚠️ **`image` prompt capability လိုအပ်သည်**

```json
{
  "type": "image",
  "mimeType": "image/png",
  "data": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB..."
}
```

| Field | အမျိုးအစား | လိုအပ်မှု | ရှင်းလင်းချက် |
|-------|------------|----------|--------------|
| `data` | string | လိုအပ် | Base64-encoded image data |
| `mimeType` | string | လိုအပ် | MIME type (image/png, image/jpeg) |
| `uri` | string | ရွေးချယ်ခွင့်ရှိ | Image source URI |
| `annotations` | object | ရွေးချယ်ခွင့်ရှိ | Metadata |

### ၃. Audio Content (အသံ)

Audio data ကို transcription သို့မဟုတ် analysis အတွက် ထည့်နိုင်ပါသည်။

⚠️ **`audio` prompt capability လိုအပ်သည်**

```json
{
  "type": "audio",
  "mimeType": "audio/wav",
  "data": "UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAAB..."
}
```

| Field | အမျိုးအစား | လိုအပ်မှု | ရှင်းလင်းချက် |
|-------|------------|----------|--------------|
| `data` | string | လိုအပ် | Base64-encoded audio data |
| `mimeType` | string | လိုအပ် | MIME type (audio/wav, audio/mp3) |
| `annotations` | object | ရွေးချယ်ခွင့်ရှိ | Metadata |

### ၄. Embedded Resource (ထည့်သွင်းထားသော resource)

Resource ၏ content ကို **တိုက်ရိုက်** ထည့်သွင်းခြင်း။ @-mentions ကဲ့သို့ context ထည့်ရန် အကောင်းဆုံး နည်းလမ်းဖြစ်ပါသည်။

⚠️ **`embeddedContext` prompt capability လိုအပ်သည်**

```json
{
  "type": "resource",
  "resource": {
    "uri": "file:///home/user/script.py",
    "mimeType": "text/x-python",
    "text": "def hello():\n    print('Hello, world!')"
  }
}
```

#### Text Resource

```json
{
  "uri": "file:///path/to/file.txt",
  "text": "File content here...",
  "mimeType": "text/plain"
}
```

#### Blob Resource

```json
{
  "uri": "file:///path/to/image.png",
  "blob": "iVBORw0KGgo...",
  "mimeType": "image/png"
}
```

### ၅. Resource Link (Resource ကိုးကားချက်)

Agent က access လုပ်နိုင်သော resource ကို reference ပြုခြင်း။

```json
{
  "type": "resource_link",
  "uri": "file:///home/user/document.pdf",
  "name": "document.pdf",
  "mimeType": "application/pdf",
  "size": 1024000
}
```

| Field | အမျိုးအစား | လိုအပ်မှု | ရှင်းလင်းချက် |
|-------|------------|----------|--------------|
| `uri` | string | လိုအပ် | Resource URI |
| `name` | string | လိုအပ် | ဖတ်ရလွယ်သော အမည် |
| `mimeType` | string | ရွေးချယ်ခွင့်ရှိ | MIME type |
| `title` | string | ရွေးချယ်ခွင့်ရှိ | Display title |
| `description` | string | ရွေးချယ်ခွင့်ရှိ | Resource အကြောင်း |
| `size` | integer | ရွေးချယ်ခွင့်ရှိ | Byte အရွယ်အစား |
| `annotations` | object | ရွေးချယ်ခွင့်ရှိ | Metadata |

## MCP ContentBlock နှင့် ဆက်စပ်ခြင်း

ACP သည် **MCP (Model Context Protocol)** ၏ `ContentBlock` structure ကို **တူညီစွာ** အသုံးပြုပါသည်။ ဤသို့ ဒီဇိုင်းလုပ်ထားခြင်းကြောင့်-

- Agent က MCP tool output ကို **ပြောင်းလဲခြင်းမရှိဘဲ** တိုက်ရိုက် ပို့နိုင်သည်
- Content transformation logic ထပ်ရေးစရာ မလို

## TypeScript ဖြင့် Content ဖန်တီးခြင်း

```typescript
// Text content
const textContent = {
  type: "text" as const,
  text: "Hello, Agent!",
};

// Image content (base64)
const imageContent = {
  type: "image" as const,
  mimeType: "image/png",
  data: fs.readFileSync("screenshot.png").toString("base64"),
};

// Embedded resource
const resourceContent = {
  type: "resource" as const,
  resource: {
    uri: "file:///home/user/main.py",
    mimeType: "text/x-python",
    text: fs.readFileSync("main.py", "utf-8"),
  },
};

// Prompt ပို့ခြင်း
await client.sessionPrompt({
  sessionId: session.sessionId,
  prompt: [textContent, imageContent, resourceContent],
});
```

## Python ဖြင့် Content ဖန်တီးခြင်း

```python
import base64

# Text content
text_content = {"type": "text", "text": "Hello, Agent!"}

# Image content
with open("screenshot.png", "rb") as f:
    image_data = base64.b64encode(f.read()).decode()
image_content = {"type": "image", "mimeType": "image/png", "data": image_data}

# Embedded resource
with open("main.py", "r") as f:
    code = f.read()
resource_content = {
    "type": "resource",
    "resource": {
        "uri": "file:///home/user/main.py",
        "mimeType": "text/x-python",
        "text": code,
    },
}

# Prompt ပို့ခြင်း
await client.session_prompt(
    session_id=session.session_id,
    prompt=[text_content, image_content, resource_content],
)
```

## နောက်တစ်ဆင့်

- [Tool Calls - Tool ခေါ်သုံးခြင်း](10-tool-calls.md) ကို ဆက်လေ့လာပါ
