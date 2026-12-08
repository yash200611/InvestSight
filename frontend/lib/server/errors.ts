import { NextResponse } from "next/server";
import { FinnhubError } from "@/lib/services/finnhub";
import { AiUnavailableError } from "@/lib/server/ai";

/** Developer diagnostics are shown outside production, or with a matching DIAGNOSTICS_TOKEN. */
export function diagnosticsEnabled(token?: string | null) {
  if (process.env.NODE_ENV !== "production") return true;
  const expected = process.env.DIAGNOSTICS_TOKEN;
  return Boolean(expected && token && token === expected);
}

/** Errors whose message is safe and useful for end users (validation, unknown ticker…). */
export class UserFacingError extends Error {}

/**
 * Message a visitor may see. In development the real cause is returned so it can
 * be fixed; in production configuration/provider failures become a calm,
 * generic message and the detail goes to the server log only.
 */
export function publicMessage(error: unknown, fallback: string): string {
  const raw = (error as any)?.message || fallback;
  if (process.env.NODE_ENV !== "production") return raw;
  if (error instanceof UserFacingError) return raw;
  if (error instanceof AiUnavailableError) return "AI analysis isn't available right now.";
  if (error instanceof FinnhubError || (error as any)?.name === "MissingKeyError") {
    return "Market data is temporarily unavailable. Please try again in a minute.";
  }
  if (/^No (company data|live quote)/.test(raw)) return raw; // unknown ticker etc.
  return fallback;
}

export function publicError(error: unknown, fallback: string, status = 500) {
  console.error(`[api] ${fallback}:`, (error as any)?.message || error);
  return NextResponse.json({ error: publicMessage(error, fallback) }, { status });
}
