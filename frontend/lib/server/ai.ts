import OpenAI from "openai";

/**
 * One chat-completion entry point for every AI feature.
 *
 * Provider is chosen from env:
 *   - OLLAMA_MODEL set  → local Ollama (OpenAI-compatible API, no key, free)
 *   - else OPENAI_API_KEY → OpenAI (gpt-4o-mini)
 */
export type AiProvider = "ollama" | "openai";

export interface AiConfig {
  provider: AiProvider;
  model: string;
  label: string;
}

export function getAiConfig(): AiConfig | null {
  if (process.env.OLLAMA_MODEL) {
    return { provider: "ollama", model: process.env.OLLAMA_MODEL, label: `Ollama · ${process.env.OLLAMA_MODEL}` };
  }
  if (process.env.OPENAI_API_KEY) {
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
    return { provider: "openai", model, label: `OpenAI · ${model}` };
  }
  return null;
}

export function ollamaBaseUrl() {
  return (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/+$/, "");
}

function client(cfg: AiConfig) {
  return cfg.provider === "ollama"
    ? new OpenAI({ baseURL: `${ollamaBaseUrl()}/v1`, apiKey: "ollama", timeout: 180_000, maxRetries: 0 })
    : new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 60_000 });
}

export class AiUnavailableError extends Error {}

export interface ChatOptions {
  messages: { role: "system" | "user" | "assistant"; content: string }[];
  temperature?: number;
  maxTokens?: number;
  json?: boolean;
}

/** Run a chat completion; returns the assistant text. Throws a readable Error on failure. */
export async function chat({ messages, temperature = 0.3, maxTokens = 1200, json = false }: ChatOptions): Promise<{ text: string; config: AiConfig }> {
  const cfg = getAiConfig();
  if (!cfg) throw new AiUnavailableError("No AI provider configured — set OLLAMA_MODEL or OPENAI_API_KEY in frontend/.env.local.");

  const params: Record<string, unknown> = {
    model: cfg.model,
    messages,
    temperature,
    max_tokens: maxTokens,
    ...(json ? { response_format: { type: "json_object" } } : {}),
    // Reasoning models on Ollama (qwen3, deepseek-r1…) otherwise spend minutes "thinking".
    ...(cfg.provider === "ollama" ? { reasoning_effort: "none" } : {}),
  };

  try {
    const completion = await client(cfg).chat.completions.create(params as any);
    const raw = (completion as any).choices?.[0]?.message?.content || "";
    // Strip any <think>…</think> block a local model may still emit.
    const text = raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    return { text, config: cfg };
  } catch (error: any) {
    if (cfg.provider === "ollama" && (error?.code === "ECONNREFUSED" || /connect|fetch failed|ECONNREFUSED/i.test(error?.message || ""))) {
      throw new AiUnavailableError(`Can't reach Ollama at ${ollamaBaseUrl()} — start it with \`ollama serve\`.`);
    }
    if (cfg.provider === "ollama" && error?.status === 404) {
      throw new AiUnavailableError(`Ollama model "${cfg.model}" not found — run \`ollama pull ${cfg.model}\`.`);
    }
    if (error?.status === 401) throw new AiUnavailableError("OpenAI rejected the API key — update OPENAI_API_KEY.");
    throw new Error(error?.message || "AI request failed");
  }
}
