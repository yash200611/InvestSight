import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServer, isSupabaseConfigured } from "@/lib/supabase/server";

// Landing URL for Supabase email-confirmation links: exchanges the one-time
// code for a session cookie, then sends the user into the app.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code && isSupabaseConfigured()) {
    const { error } = await getSupabaseServer().auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL(`/auth/login?error=${encodeURIComponent(error.message)}`, request.url));
    }
  }
  return NextResponse.redirect(new URL("/dashboard", request.url));
}
