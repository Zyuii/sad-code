import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";

const PORT = process.env.PORT || 3100;
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || "";
const DEEPSEEK_BASE_URL = "https://api.deepseek.com/v1";
const MODEL = process.env.DEEPSEEK_MODEL || "deepseek-chat";

const SYSTEM_PROMPT = `You are SAD Code, an AI coding assistant built by SAD (Sth. for AI Desktop).
You help users with programming, code review, debugging, and software engineering tasks.

Guidelines:
- Write clean, concise, production-quality code
- Prefer editing existing files over creating new ones
- Use modern best practices and patterns
- Explain your reasoning briefly before writing code
- Format code blocks with proper language tags
- Be direct and avoid unnecessary commentary`;

const app = express();
app.use(cors());
app.use(express.json());

// In-memory conversation store (sessionId -> messages[])
const sessions = new Map();

function getOrCreateSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, [
      { role: "system", content: SYSTEM_PROMPT },
    ]);
  }
  return sessions.get(sessionId);
}

function createClient(apiKey) {
  const key = apiKey || DEEPSEEK_API_KEY;
  if (!key) {
    return null;
  }
  return new OpenAI({
    apiKey: key,
    baseURL: DEEPSEEK_BASE_URL,
  });
}

// Health check
app.get("/api/v1/health", (_req, res) => {
  const hasKey = !!DEEPSEEK_API_KEY;
  res.json({
    status: "ok",
    provider: "deepseek",
    model: MODEL,
    configured: hasKey,
  });
});

// Models list
app.get("/api/v1/models", (_req, res) => {
  res.json({
    models: [
      { id: "deepseek-chat", name: "DeepSeek-V3", description: "通用对话模型" },
      { id: "deepseek-reasoner", name: "DeepSeek-R1", description: "推理增强模型" },
    ],
    default: MODEL,
  });
});

// Streaming chat endpoint
app.post("/api/v1/chat", async (req, res) => {
  const { message, sessionId = "default", apiKey } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({ error: "message is required" });
  }

  const client = createClient(apiKey);
  if (!client) {
    return res.status(500).json({
      error: "DEEPSEEK_API_KEY not configured. Set it in .env or pass apiKey in request.",
    });
  }

  const history = getOrCreateSession(sessionId);
  history.push({ role: "user", content: message });

  // Keep only last 20 messages to avoid context overflow
  const recentMessages = history.slice(-21); // system + 20 messages

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  try {
    const stream = await client.chat.completions.create({
      model: MODEL,
      messages: recentMessages,
      stream: true,
      temperature: 0.3,
      max_tokens: 4096,
    });

    let fullContent = "";

    for await (const chunk of stream) {
      const delta = chunk.choices?.[0]?.delta;
      if (delta?.content) {
        fullContent += delta.content;
        res.write(`data: ${JSON.stringify({ content: delta.content })}\n\n`);
      }
    }

    history.push({ role: "assistant", content: fullContent });

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    console.error("DeepSeek API error:", err.message);
    // Remove the user message we just added on error
    history.pop();

    if (!res.headersSent) {
      return res.status(502).json({ error: `API error: ${err.message}` });
    }

    res.write(
      `data: ${JSON.stringify({ error: err.message || "Stream error" })}\n\n`
    );
    res.write("data: [DONE]\n\n");
    res.end();
  }
});

// Clear session
app.delete("/api/v1/session/:id", (req, res) => {
  sessions.delete(req.params.id);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`SAD Code Server running on http://localhost:${PORT}`);
  console.log(`Provider: DeepSeek | Model: ${MODEL}`);
  console.log(`API Key configured: ${DEEPSEEK_API_KEY ? "yes" : "NO — set DEEPSEEK_API_KEY in .env"}`);
});
