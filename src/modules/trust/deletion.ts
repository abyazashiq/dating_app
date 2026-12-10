import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";
import type { Actor } from "@/src/contracts";
import { trustRpc } from "./repository";

// Never export this client. Only deletion-specific operations are permitted here.
function deletionAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new AppError("DEPENDENCY_UNAVAILABLE", "Deletion service is not configured. Your account has not changed.", 503);
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function requestOwnDeletion(actor: Actor, password: string) {
  const db = await createClient();
  const { data: { user }, error } = await db.auth.getUser();
  if (error || user?.id !== actor.id || !user.email) throw new AppError("UNAUTHENTICATED", "Sign in again before deleting.", 401);
  const admin = deletionAdmin();
  const verifier = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const verified = await verifier.auth.signInWithPassword({ email: user.email, password });
  if (verified.error || verified.data.user?.id !== actor.id || !verified.data.session) {
    throw new AppError("REAUTH_REQUIRED", "The password was not accepted. Your account has not changed.", 403);
  }
  const { data: requestId, error: beginError } = await admin.rpc("trust_begin_deletion", { p_subject: actor.id });
  if (beginError || typeof requestId !== "string") {
    await verifier.auth.signOut();
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Deletion could not be started. Try again.", 503);
  }
  // Global refresh-token revocation; existing JWTs are also denied by account
  // status in server guards and must be denied by every domain's RLS.
  const revoked = await admin.auth.admin.signOut(verified.data.session.access_token, "global");
  if (!revoked.error) {
    await admin.from("privacy_cleanup_receipts").upsert({ request_id: requestId, scope: "sessions" });
  }
  await db.auth.signOut({ scope: "local" });
  return {
    id: requestId, status: "blocked", hidden: true,
    sessionsRevoked: !revoked.error,
    message: "Your account is hidden and application access is denied. Erasure is pending verified domain cleanup; Auth deletion is not complete.",
  };
}

/** Explicit admin retry, NOT a general-purpose Auth admin endpoint. */
export async function retryDeletion(actor: Actor, requestId: string) {
  if (actor.role !== "admin") throw new AppError("FORBIDDEN", "Only an administrator can retry deletion jobs.", 403);
  await trustRpc("trust_authorize_deletion_retry", { p_request: requestId });
  const admin = deletionAdmin();
  const { data: subjectId, error } = await admin.rpc("trust_claim_deletion", { p_request: requestId });
  if (error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Deletion job could not be claimed.", 503);
  if (typeof subjectId !== "string") return { id: requestId, status: "pending", message: "Cleanup receipts are incomplete, the job is already complete, or its retry window has not opened." };
  try {
    const existing = await admin.auth.admin.getUserById(subjectId);
    let removed = existing.error?.code === "user_not_found";
    if (!existing.error && existing.data.user?.id === subjectId) {
      const deleted = await admin.auth.admin.deleteUser(subjectId, false);
      if (!deleted.error) {
        const checked = await admin.auth.admin.getUserById(subjectId);
        removed = checked.error?.code === "user_not_found";
      }
    }
    const finished = await admin.rpc("trust_finish_deletion", { p_request: requestId, p_success: removed });
    if (finished.error || finished.data !== true) throw new Error("receipt update failed");
    return { id: requestId, status: removed ? "completed" : "blocked" };
  } catch {
    await admin.rpc("trust_finish_deletion", { p_request: requestId, p_success: false });
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Deletion remains pending and can be retried safely.", 503);
  }
}
