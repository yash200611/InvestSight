import { publicError } from "@/lib/server/errors";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/server";
import { parseDealInput } from "@/lib/server/deals";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const parsed = parseDealInput(await request.json().catch(() => null), { partial: true });
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { data, error } = await auth.supabase
    .from("deals")
    .update(parsed.value)
    .eq("id", params.id)
    .select()
    .maybeSingle();

  if (error) return publicError(error, "Database request failed");
  if (!data) return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  return NextResponse.json(data);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.supabase.from("deals").delete().eq("id", params.id).select("id");
  if (error) return publicError(error, "Database request failed");
  if (!data?.length) return NextResponse.json({ error: "Deal not found" }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
