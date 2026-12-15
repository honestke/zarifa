import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { BACKEND } from "@/lib/backend";
import { safeNext } from "@/lib/site";

/** Landing page for Supabase email links (sign-up confirmation, password reset). */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const next = safeNext(url.searchParams.get("next"), "/dashboard");
  if (BACKEND !== "supabase") return NextResponse.redirect(new URL(next, url));

  const { createSupabaseServer } = await import("@/lib/supabase/server");
  const sb = await createSupabaseServer();
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  const { error } = code
    ? await sb.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await sb.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error("missing code") };

  if (error) return NextResponse.redirect(new URL("/login?confirm=failed", url));
  return NextResponse.redirect(new URL(next, url));
}
