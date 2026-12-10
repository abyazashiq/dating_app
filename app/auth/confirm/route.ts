import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token_hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  let destination = "/auth/error";
  if (token_hash && (type === "signup" || type === "email" || type === "recovery") &&
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    const db = await createClient();
    const { error } = await db.auth.verifyOtp({ token_hash, type });
    if (!error) destination = type === "recovery" ? "/auth/update-password" : "/onboarding";
  }
  const response = NextResponse.redirect(new URL(destination, process.env.APP_BASE_URL || url.origin));
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
