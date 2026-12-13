import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Actor } from "@/src/contracts";
import { AppError } from "./errors";
import { z } from "zod";

const actorRowSchema = z.object({
  id: z.uuid(), role: z.enum(["member", "moderator", "admin"]),
  cohort: z.string(), mode: z.enum(["evaluation", "live"]), status: z.string(),
});

export async function requireActor(): Promise<Actor> {
  return verifiedActor(false);
}

/** Privacy endpoints only. Never use to authorize dating, chat or profile access. */
export async function requireRightsActor(): Promise<Actor> {
  return verifiedActor(true);
}

async function verifiedActor(rightsOnly: boolean): Promise<Actor> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "The evaluation database has not been configured.", 503);
  }
  const db = await createClient();
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user) throw new AppError("UNAUTHENTICATED", "Sign in to continue.", 401);
  if (!user.email_confirmed_at) throw new AppError("EMAIL_VERIFICATION_REQUIRED", "Confirm your email before continuing.", 403);
  const result = rightsOnly
    ? await db.rpc("privacy_own_actor")
    : await db.from("accounts").select("id,role,cohort,mode,status").eq("id", user.id).single();
  const { data, error: accountError } = result;
  if (accountError || !data) throw new AppError("ACCOUNT_REQUIRED", "Complete your account setup.", 403);
  const parsed = actorRowSchema.safeParse(data);
  if (!parsed.success) throw new AppError("ACCOUNT_UNAVAILABLE", "This account is not available.", 403);
  const account = parsed.data;
  if (account.id !== user.id || ![...(rightsOnly ? ["suspended"] : []), "active"].includes(account.status)) {
    throw new AppError("ACCOUNT_UNAVAILABLE", "This account is not available.", 403);
  }
  if (account.mode !== "evaluation" || account.cohort !== "evaluation") {
    throw new AppError("ACCOUNT_UNAVAILABLE", "This account is not available in this application.", 403);
  }
  return { id: account.id, role: account.role, cohort: account.cohort, mode: account.mode };
}
