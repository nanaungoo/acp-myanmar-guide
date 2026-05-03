# ၂၀။ Production Deployment

## Production-ready Agent ရေးခြင်း

Development မှ production သို့ ပြောင်းလဲရာတွင် ထည့်စဉ်းစားရမည့် အချက်များ-

## ၁. Error Handling

```typescript
const agent = new AgentSideConnection({
  sessionPrompt: async (params) => {
    try {
      // Main logic
      return await processPrompt(params);
    } catch (error) {
      // Error ကို graceful ဖြင့် handle ခြင်း
      agent.sendUpdate({
        sessionId: params.sessionId,
        update: {
          sessionUpdate: "agent_message_chunk",
          content: {
            type: "text",
            text: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
          },
        },
      });

      return { stopReason: "end_turn" };
    }
  },
});
```

## ၂. Logging

```typescript
import { createLogger, format, transports } from "winston";

const logger = createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: format.combine(
    format.timestamp(),
    format.json(),
  ),
  transports: [
    // File တွင် ရေးခြင်း (stderr မဟုတ်)
    new transports.File({ filename: "agent.log" }),
  ],
});

// Agent တွင် logging ထည့်ခြင်း
const agent = new AgentSideConnection({
  initialize: async (params) => {
    logger.info("Client connected", { clientInfo: params.clientInfo });
    // ...
  },

  sessionPrompt: async (params) => {
    logger.info("Prompt received", {
      sessionId: params.sessionId,
      promptLength: params.prompt.length,
    });
    // ...
  },
});
```

## ၃. Configuration Management

```typescript
interface AgentConfig {
  name: string;
  version: string;
  maxConcurrentSessions: number;
  sessionTimeoutMs: number;
  logLevel: string;
}

function loadConfig(): AgentConfig {
  return {
    name: process.env.AGENT_NAME || "my-agent",
    version: process.env.AGENT_VERSION || "1.0.0",
    maxConcurrentSessions: parseInt(process.env.MAX_SESSIONS || "10"),
    sessionTimeoutMs: parseInt(process.env.SESSION_TIMEOUT_MS || "300000"),
    logLevel: process.env.LOG_LEVEL || "info",
  };
}
```

## ၄. Resource Management

```typescript
class ResourceManager {
  private activeSessions = new Map<string, SessionContext>();
  private config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
  }

  async createSession(sessionId: string): Promise<void> {
    if (this.activeSessions.size >= this.config.maxConcurrentSessions) {
      throw new Error("Max concurrent sessions reached");
    }

    this.activeSessions.set(sessionId, {
      createdAt: Date.now(),
      lastActivity: Date.now(),
    });

    // Timeout သတ်မှတ်ခြင်း
    setTimeout(() => {
      this.cleanupSession(sessionId);
    }, this.config.sessionTimeoutMs);
  }

  async cleanupSession(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      // Resources ရှင်းလင်းခြင်း
      this.activeSessions.delete(sessionId);
      logger.info("Session cleaned up", { sessionId });
    }
  }

  getActiveSessionCount(): number {
    return this.activeSessions.size;
  }
}
```

## ၅. Graceful Shutdown

```typescript
const shutdown = async () => {
  logger.info("Shutting down gracefully...");

  // Active sessions အားလုံးကို ပိတ်ခြင်း
  for (const [sessionId] of resourceManager.activeSessions) {
    await resourceManager.cleanupSession(sessionId);
  }

  // Process exit
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
```

## ၆. Health Check

```typescript
// Agent က health status ပြန်ခြင်း
agent.setRequestHandler("_health/check", async () => ({
  status: "healthy",
  uptime: process.uptime(),
  activeSessions: resourceManager.getActiveSessionCount(),
  memoryUsage: process.memoryUsage(),
  version: config.version,
}));
```

## ၇. Security

```typescript
// Path validation
function validatePath(requestedPath: string, allowedRoot: string): boolean {
  const resolved = path.resolve(requestedPath);
  return resolved.startsWith(allowedRoot);
}

// Input sanitization
function sanitizeInput(input: string): string {
  // Prompt injection prevention
  return input.replace(/<script[^>]*>.*?<\/script>/gi, "");
}

// Rate limiting
class RateLimiter {
  private requests = new Map<string, number[]>();

  check(clientId: string, limit: number, windowMs: string): boolean {
    const now = Date.now();
    const window = parseInt(windowMs) * 1000;
    const requests = this.requests.get(clientId) || [];
    const recent = requests.filter((t) => now - t < window);

    if (recent.length >= limit) return false;

    recent.push(now);
    this.requests.set(clientId, recent);
    return true;
  }
}
```

## Docker Deployment

```dockerfile
FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist/ ./dist/

ENV NODE_ENV=production
ENV LOG_LEVEL=info

CMD ["node", "dist/agent.js"]
```

## Process Manager (PM2)

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: "acp-agent",
    script: "dist/agent.js",
    instances: 1,
    env: {
      NODE_ENV: "production",
      LOG_LEVEL: "info",
    },
    error_file: "logs/error.log",
    out_file: "logs/output.log",
    max_memory_restart: "500M",
  }],
};
```

```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## Testing

```typescript
import { describe, it, expect } from "vitest";

describe("ACP Agent", () => {
  it("should initialize correctly", async () => {
    const result = await agent.initialize({
      protocolVersion: 1,
      clientCapabilities: {},
      clientInfo: { name: "test", version: "1.0.0" },
    });

    expect(result.protocolVersion).toBe(1);
    expect(result.agentInfo.name).toBe("my-agent");
  });

  it("should handle session prompt", async () => {
    const session = await agent.sessionNew({ cwd: "/tmp" });

    const result = await agent.sessionPrompt({
      sessionId: session.sessionId,
      prompt: [{ type: "text", text: "Hello" }],
    });

    expect(result.stopReason).toBe("end_turn");
  });
});
```

## Monitoring

```typescript
import { Counter, Histogram } from "prom-client";

const promptCounter = new Counter({
  name: "acp_prompts_total",
  help: "Total number of prompts processed",
});

const promptDuration = new Histogram({
  name: "acp_prompt_duration_seconds",
  help: "Prompt processing duration",
  buckets: [0.1, 0.5, 1, 2, 5, 10],
});

// Metrics endpoint
agent.setRequestHandler("_metrics", async () => ({
  prompts: promptCounter.get(),
  duration: promptDuration.get(),
}));
```

## နောက်တစ်ဆင့်

- [ACP Ecosystem မှ Agent များ](21-ecosystem-agents.md) ကို ဆက်လေ့လာပါ
