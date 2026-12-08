import OpenAI from "openai";

/**
 * One chat-completion entry point for every AI feature.
 *
 * Provider is chosen from env:
 *   - OLLAMA_MODEL set  → local Ollama (OpenAI-compatible API, no key, free)
 *   - else OPENAI_API_KEY → OpenAI, or any OpenAI-compatible host when
 *     OPENAI_BASE_URL is set (e.g. Groq: https://api.groq.com/openai/v1)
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
    const host = openaiBaseUrl() ? new URL(openaiBaseUrl()!).hostname.replace(/^api\./, "") : "OpenAI";
    return { provider: "openai", model, label: `${host} · ${model}` };
  }
  return null;
}

export function openaiBaseUrl(): string | undefined {
  return process.env.OPENAI_BASE_URL?.replace(/\/+$/, "") || undefined;
}

export function ollamaBaseUrl() {
  return (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/+$/, "");
}

function client(cfg: AiConfig) {
  return cfg.provider === "ollama"
    ? new OpenAI({ baseURL: `${ollamaBaseUrl()}/v1`, apiKey: "ollama", timeout: 180_000, maxRetries: 0 })
    : new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: openaiBaseUrl(), timeout: 60_000 });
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
    if (error?.status === 401) throw new AiUnavailableError("The AI provider rejected OPENAI_API_KEY — update it.");
    throw new Error(error?.message || "AI request failed");
  }
}

/**
 * Streaming variant of chat(): yields text deltas as the model produces them,
 * so the UI can render the answer immediately instead of after the full
 * completion (local models can take a minute for a long answer).
 * Connection/config errors are thrown before the first yield.
 */
export async function chatStream({ messages, temperature = 0.3, maxTokens = 900 }: Omit<ChatOptions, "json">): Promise<{ config: AiConfig; stream: AsyncGenerator<string> }> {
  const cfg = getAiConfig();
  if (!cfg) throw new AiUnavailableError("No AI provider configured — set OLLAMA_MODEL or OPENAI_API_KEY in frontend/.env.local.");

  const params: Record<string, unknown> = {
    model: cfg.model,
    messages,
    temperature,
    max_tokens: maxTokens,
    stream: true,
    ...(cfg.provider === "ollama" ? { reasoning_effort: "none" } : {}),
  };

  let completion: AsyncIterable<any>;
  try {
    completion = (await client(cfg).chat.completions.create(params as any)) as any;
  } catch (error: any) {
    if (cfg.provider === "ollama" && /connect|fetch failed|ECONNREFUSED/i.test(`${error?.code} ${error?.message}`)) {
      throw new AiUnavailableError(`Can't reach Ollama at ${ollamaBaseUrl()} — start it with \`ollama serve\`.`);
    }
    if (cfg.provider === "ollama" && error?.status === 404) {
      throw new AiUnavailableError(`Ollama model "${cfg.model}" not found — run \`ollama pull ${cfg.model}\`.`);
    }
    if (error?.status === 401) throw new AiUnavailableError("The AI provider rejected OPENAI_API_KEY — update it.");
    throw new Error(error?.message || "AI request failed");
  }

  async function* deltas() {
    let inThink = false;
    let pending = "";
    for await (const chunk of completion) {
      pending += chunk?.choices?.[0]?.delta?.content ?? "";
      // Drop any <think>…</think> span a reasoning model still emits.
      let out = "";
      while (pending) {
        if (inThink) {
          const end = pending.indexOf("</think>");
          if (end === -1) { pending = pending.slice(-8); break; }
          pending = pending.slice(end + 8);
          inThink = false;
        } else {
          const start = pending.indexOf("<think>");
          if (start === -1) {
            // Hold back a possible partial "<think" tag at the end.
            const hold = pending.lastIndexOf("<");
            const safe = hold !== -1 && pending.length - hold < 7 ? hold : pending.length;
            out += pending.slice(0, safe);
            pending = pending.slice(safe);
            break;
          }
          out += pending.slice(0, start);
          pending = pending.slice(start + 7);
          inThink = true;
        }
      }
      if (out) yield out;
    }
    if (!inThink && pending) yield pending;
  }

  return { config: cfg, stream: deltas() };
}
