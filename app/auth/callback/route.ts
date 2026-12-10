import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  let destination = "/auth/error";
  if (code && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    const db = await createClient();
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) destination = url.searchParams.get("next") === "reset" ? "/auth/update-password" : "/onboarding";
  }
  const response = NextResponse.redirect(new URL(destination, process.env.APP_BASE_URL || url.origin));
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
