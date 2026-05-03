# ၁၉။ Session Persistence နှင့် Resume

## Session Persistence ဆိုတာဘာလဲ

Session persistence ဆိုတာ session data ကို **သိမ်းဆည်းထားပြီး** နောက်မှ **ပြန်ဖွင့်** နိုင်ခြင်း ဖြစ်ပါသည်။ Agent restart ဖြစ်ပြီးနောက်လည်း conversation ကို ဆက်လက်နိုင်ပါသည်။

## Session Load vs Resume

| အချက် | `session/load` | `session/resume` |
|--------|---------------|-----------------|
| **History replay** | ✅ လုပ်ပါသည် | ❌ မလုပ်ပါ |
| **Capability** | `loadSession` | `sessionCapabilities.resume` |
| **အသုံး** | History ပြန်ကြည့်ရန် | Context restore ရန် |
| **Performance** | နှေးနိုင်သည် | မြန်ပါသည် |

## Agent ဘက်မှ Session Persistence

### Session State သိမ်းဆည်းခြင်း

```typescript
import * as fs from "fs/promises";
import * as path from "path";

interface SessionState {
  id: string;
  history: ConversationEntry[];
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

class SessionStore {
  private sessionsDir: string;

  constructor(baseDir: string) {
    this.sessionsDir = path.join(baseDir, ".acp-sessions");
  }

  async ensureDir() {
    await fs.mkdir(this.sessionsDir, { recursive: true });
  }

  async save(session: SessionState): Promise<void> {
    await this.ensureDir();
    const filePath = path.join(this.sessionsDir, `${session.id}.json`);
    session.updatedAt = new Date().toISOString();
    await fs.writeFile(filePath, JSON.stringify(session, null, 2));
  }

  async load(sessionId: string): Promise<SessionState | null> {
    try {
      const filePath = path.join(this.sessionsDir, `${sessionId}.json`);
      const data = await fs.readFile(filePath, "utf-8");
      return JSON.parse(data);
    } catch {
      return null;
    }
  }

  async list(): Promise<string[]> {
    await this.ensureDir();
    const files = await fs.readdir(this.sessionsDir);
    return files
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.replace(".json", ""));
  }

  async delete(sessionId: string): Promise<void> {
    const filePath = path.join(this.sessionsDir, `${sessionId}.json`);
    await fs.unlink(filePath).catch(() => {});
  }
}
```

### Agent with Session Persistence

```typescript
const store = new SessionStore(process.cwd());

const agent = new AgentSideConnection({
  initialize: async (params) => ({
    protocolVersion: 1,
    agentCapabilities: {
      loadSession: true,
      promptCapabilities: { embeddedContext: true },
      sessionCapabilities: {
        resume: {},  // Resume ပံ့ပိုးကြောင်း
        close: {},   // Close ပံ့ပိုးကြောင်း
      },
    },
    agentInfo: { name: "persistent-agent", title: "Persistent Agent", version: "1.0.0" },
  }),

  sessionNew: async (params) => {
    const sessionId = `sess_${Date.now()}`;
    const session: SessionState = {
      id: sessionId,
      history: [],
      metadata: { cwd: params.cwd },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await store.save(session);
    return { sessionId };
  },

  sessionLoad: async (params) => {
    const session = await store.load(params.sessionId);
    if (!session) {
      throw { code: -32000, message: "Session not found" };
    }

    // History replay
    for (const entry of session.history) {
      agent.sendUpdate({
        sessionId: params.sessionId,
        update: entry,
      });
    }

    return null;
  },

  sessionResume: async (params) => {
    const session = await store.load(params.sessionId);
    if (!session) {
      throw { code: -32000, message: "Session not found" };
    }

    // History replay မလုပ်ဘဲ context restore သာ လုပ်သည်
    return {};
  },

  sessionClose: async (params) => {
    await store.delete(params.sessionId);
    return {};
  },

  sessionPrompt: async (params) => {
    const session = await store.load(params.sessionId);
    if (!session) {
      throw { code: -32000, message: "Session not found" };
    }

    // User message သိမ်းခြင်း
    const userEntry = {
      sessionUpdate: "user_message_chunk",
      content: { type: "text", text: extractText(params.prompt) },
    };
    session.history.push(userEntry);

    // Response
    const responseEntry = {
      sessionUpdate: "agent_message_chunk",
      content: { type: "text", text: "Response from persistent agent" },
    };
    session.history.push(responseEntry);

    await store.save(session);

    agent.sendUpdate({
      sessionId: params.sessionId,
      update: responseEntry,
    });

    return { stopReason: "end_turn" };
  },
});
```

## Client ဘက်မှ Session Management

```typescript
// Initialize တွင် capabilities စစ်ဆေးခြင်း
const initResult = await client.initialize();

const canLoad = initResult.agentCapabilities.loadSession;
const canResume = initResult.agentCapabilities.sessionCapabilities?.resume;
const canClose = initResult.agentCapabilities.sessionCapabilities?.close;

// Session အသစ် ဖန်တီးခြင်း
const session = await client.sessionNew({ cwd: process.cwd() });

// Session ပြန်ဖွင့်ခြင်း (history replay ပါ)
if (canLoad) {
  await client.sessionLoad({
    sessionId: "sess_old_123",
    cwd: process.cwd(),
    mcpServers: [],
  });
}

// Session ပြန်ဆက်ခြင်း (history replay မပါ)
if (canResume) {
  await client.sessionResume({
    sessionId: "sess_old_123",
    cwd: process.cwd(),
    mcpServers: [],
  });
}

// Session ပိတ်ခြင်း
if (canClose) {
  await client.sessionClose({
    sessionId: "sess_old_123",
  });
}
```

## Database ဖြင့် Persistence

Production အတွက် database သုံးနိုင်ပါသည်-

```typescript
import Database from "better-sqlite3";

class DatabaseSessionStore {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        history TEXT NOT NULL,
        metadata TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);
  }

  async save(session: SessionState): Promise<void> {
    this.db.prepare(`
      INSERT OR REPLACE INTO sessions (id, history, metadata, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      session.id,
      JSON.stringify(session.history),
      JSON.stringify(session.metadata),
      session.createdAt,
      new Date().toISOString(),
    );
  }

  async load(sessionId: string): Promise<SessionState | null> {
    const row = this.db.prepare("SELECT * FROM sessions WHERE id = ?").get(sessionId);
    if (!row) return null;

    return {
      id: row.id,
      history: JSON.parse(row.history),
      metadata: JSON.parse(row.metadata),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
```

## Best Practices

1. **定期保存** - prompt turn တိုင်းတွင် session သိမ်းပါ
2. **History size** - history ကြီးလွန်းပါက old entries ဖျက်ပါ
3. **Error recovery** - corrupt session data ကို handle ပါ
4. **Cleanup** - မသုံးတော့သော sessions ကို ဖျက်ပါ

## နောက်တစ်ဆင့်

- [Production Deployment](20-production-deployment.md) ကို ဆက်လေ့လာပါ
