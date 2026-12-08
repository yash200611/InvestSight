import { publicError } from "@/lib/server/errors";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/server";
import { parseDealInput } from "@/lib/server/deals";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.supabase
    .from("deals")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) return publicError(error, "Database request failed");
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const parsed = parseDealInput(await request.json().catch(() => null), { partial: false });
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { data, error } = await auth.supabase
    .from("deals")
    .insert({ ...parsed.value, user_id: auth.user.id })
    .select()
    .single();

  if (error) return publicError(error, "Database request failed");
  return NextResponse.json(data, { status: 201 });
}
