import { publicError } from "@/lib/server/errors";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.supabase
    .from("pitch_decks")
    .select("id, ticker, target_ticker, deck_type, slides, ai_generated, created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) return publicError(error, "Database request failed");
  return NextResponse.json(data);
}
