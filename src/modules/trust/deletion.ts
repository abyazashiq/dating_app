import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";
import type { Actor } from "@/src/contracts";
import { trustRpc } from "./repository";
import type { Database } from "@/src/core/database.generated";

// Never export this client. Only deletion-specific operations are permitted here.
function deletionAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key?.startsWith("sb_secret_")) throw new AppError("DEPENDENCY_UNAVAILABLE", "Deletion service is not configured.", 503);
  return createSupabaseClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function requestOwnDeletion(actor: Actor, password: string) {
  const db = await createClient();
  const { data: { user }, error } = await db.auth.getUser();
  if (error || user?.id !== actor.id || !user.email) throw new AppError("UNAUTHENTICATED", "Sign in again before deleting.", 401);
  const admin = deletionAdmin();
  const verifier = createSupabaseClient<Database>(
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
  let result: DeletionResult;
  try { result = await processDeletion(admin, requestId); }
  catch {
    result = { id: requestId, status: "blocked", message: "Your account is hidden. Cleanup could not finish; keep this request ID for an administrator retry. Auth erasure has not been confirmed." };
  }
  await db.auth.signOut({ scope: "local" });
  return { ...result, hidden: true };
}

/** Explicit admin retry, NOT a general-purpose Auth admin endpoint. */
export async function retryDeletion(actor: Actor, requestId: string) {
  if (actor.role !== "admin") throw new AppError("FORBIDDEN", "Only an administrator can retry deletion jobs.", 403);
  await trustRpc("trust_authorize_deletion_retry", { p_request: requestId });
  return processDeletion(deletionAdmin(), requestId);
}

type DeletionResult = { id: string; status: string; message: string; missingScopes?: string[] };

/** One bounded attempt; never an exported general-purpose privileged client. */
async function processDeletion(admin: ReturnType<typeof deletionAdmin>, requestId: string): Promise<DeletionResult> {
  const job = await admin.from("privacy_requests").select("status,last_error_code,next_attempt_at")
    .eq("id", requestId).eq("kind", "deletion").single();
  if (job.error || !job.data) throw new AppError("NOT_FOUND", "Deletion request unavailable.", 404);
  if (job.data.status === "completed") return { id: requestId, status: "completed", message: "Cleanup and Auth erasure were verified. Provider backups follow their retention schedules." };
  if (new Date(job.data.next_attempt_at).getTime() > Date.now()) {
    return { id: requestId, status: "pending", message: "This deletion is already being processed or its safe retry window has not opened." };
  }
  try {
    // An empty folder is not sufficient: an upload that began before hiding the
    // account may still write. Never age out or cancel a live/uncertain intent.
    const intents = await admin.rpc("trust_media_intents_ready", { p_request: requestId });
    if (intents.error || intents.data !== true) throw new Error("upload acknowledgment pending");
    const manifest = await admin.rpc("trust_deletion_storage_manifest", { p_request: requestId });
    if (manifest.error) throw new Error("storage manifest unavailable");
    const objects = (manifest.data as { available: boolean; objects: Array<{ bucket: string; name: string }> }).objects;
    // Bounded work; another explicit retry handles any remainder. Object removal
    // always uses the Storage API, never DELETE on storage metadata.
    const byBucket = new Map<string, string[]>();
    for (const object of objects.slice(0, 500)) {
      byBucket.set(object.bucket, [...(byBucket.get(object.bucket) ?? []), object.name]);
    }
    for (const [bucket, names] of byBucket) {
      for (let start = 0; start < names.length; start += 100) {
        const removed = await admin.storage.from(bucket).remove(names.slice(start, start + 100));
        if (removed.error) throw new Error("storage removal pending");
      }
    }
    const storage = await admin.rpc("trust_verify_storage_cleanup", { p_request: requestId });
    if (storage.error || storage.data !== true) throw new Error("storage verification pending");
    // The first attempt also uses Auth's global signOut. This SQL retry erases
    // only the already-hidden subject's sessions and never exposes token values.
    const receipt = await admin.from("privacy_cleanup_receipts").select("scope")
      .eq("request_id", requestId).eq("scope", "sessions").maybeSingle();
    if (receipt.error) throw new Error("session receipt unavailable");
    if (!receipt.data) {
      const sessions = await admin.rpc("trust_revoke_deletion_sessions", { p_request: requestId });
      if (sessions.error || sessions.data !== true) throw new Error("session revocation pending");
    }
    const purge = await admin.rpc("trust_purge_known_scopes", { p_request: requestId });
    if (purge.error) throw new Error("domain purge pending");
    const cleanup = purge.data as { busy?: boolean; missingScopes?: string[] };
    if (cleanup.busy || cleanup.missingScopes?.length) return {
      id: requestId, status: "pending", missingScopes: cleanup.missingScopes,
      message: cleanup.busy ? "Another worker holds this deletion attempt." :
        "Your account is hidden. Verified cleanup is still pending for the listed scopes; Auth erasure is not complete.",
    };
  } catch {
    await admin.from("privacy_requests").update({
      status: "blocked", last_error_code: "CLEANUP_RETRY",
      next_attempt_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    }).eq("id", requestId).neq("status", "completed").neq("status", "processing");
    return { id: requestId, status: "blocked", message: "Your account is hidden. A dependency prevented cleanup; an administrator can retry this request. Auth erasure is not confirmed." };
  }
  const { data: subjectId, error } = await admin.rpc("trust_claim_deletion", { p_request: requestId });
  if (error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Deletion job could not be claimed.", 503);
  if (typeof subjectId !== "string") return { id: requestId, status: "pending", message: "A cleanup receipt or safe retry window is still pending." };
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
    return {
      id: requestId, status: removed ? "completed" : "blocked",
      message: removed ? "Known domain data, stored objects and sessions were cleaned up and Auth erasure was verified. Provider backups follow their retention schedules." :
        "Domain cleanup is verified, but Auth deletion remains pending and can be retried safely.",
    };
  } catch {
    await admin.rpc("trust_finish_deletion", { p_request: requestId, p_success: false });
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Deletion remains pending and can be retried safely.", 503);
  }
}
