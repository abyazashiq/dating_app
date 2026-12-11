import "server-only";
import sharp from "sharp";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { requireActor } from "@/src/core/auth";
import { AppError } from "@/src/core/errors";

const BUCKET = "profile-media";
const MAX_BYTES = 5 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new AppError("DEPENDENCY_UNAVAILABLE", "Photo storage is not configured.", 503);
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
function unavailable() {
  return new AppError("DEPENDENCY_UNAVAILABLE", "Photo storage could not complete this request. Please retry.", 503);
}
function notFound() { return new AppError("NOT_FOUND", "Photo not available.", 404); }

// Fixed scopes prevent callers bypassing the limit by cycling random media IDs.
async function mediaLimit(mutation: boolean) {
  const db = await createClient();
  const { data, error } = await db.rpc("check_rate_limit", {
    p_scope: mutation ? "media:mutate" : "media:read", p_limit: mutation ? 20 : 120,
  });
  if (error) throw unavailable();
  if (!data) throw new AppError("RATE_LIMITED", "Please wait before trying photos again.", 429);
  return db;
}

export async function listProfileMedia() {
  const actor = await requireActor();
  await mediaLimit(false);
  const { data, error } = await adminClient().from("media")
    .select("id,created_at,deleted_at").eq("user_id", actor.id)
    .order("created_at", { ascending: false }).limit(24);
  if (error) throw unavailable();
  return { photos: data.map(row => ({
    id: row.id as string, created_at: row.created_at as string, deletion_pending: !!row.deleted_at,
  })) };
}

async function normalizePhoto(file: File) {
  if (!file.size || file.size > MAX_BYTES) {
    throw new AppError("INVALID_IMAGE", "Choose a JPEG, PNG or WebP photo up to 5 MB.", 400);
  }
  const input = Buffer.from(await file.arrayBuffer());
  const format = input.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? "jpeg"
    : input.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "png"
    : input.toString("ascii", 0, 4) === "RIFF" && input.toString("ascii", 8, 12) === "WEBP" ? "webp" : null;
  if (!format) throw new AppError("INVALID_IMAGE", "Only JPEG, PNG and WebP photos are accepted.", 400);
  try {
    const image = sharp(input, { limitInputPixels: 25_000_000, failOn: "warning", animated: false });
    const metadata = await image.metadata();
    if (metadata.format !== format || (metadata.pages ?? 1) > 1) throw new Error("Unsupported image");
    // Sharp removes metadata unless explicitly retained. Never call withMetadata().
    const output = await image.rotate().resize({
      width: 1600, height: 1600, fit: "inside", withoutEnlargement: true,
    }).flatten({ background: "#ffffff" }).jpeg({ quality: 85 }).toBuffer();
    if (!output.length || output.length > MAX_BYTES) throw new Error("Output size");
    return output;
  } catch {
    throw new AppError("INVALID_IMAGE", "This photo could not be decoded safely. Try another JPEG, PNG or WebP.", 400);
  }
}

export async function uploadProfileMedia(request: Request) {
  const actor = await requireActor();
  await mediaLimit(true);
  let form: FormData;
  try { form = await request.formData(); }
  catch { throw new AppError("INVALID_INPUT", "Choose a photo using the upload form.", 400); }
  const file = form.get("file");
  if (!(file instanceof File) || form.getAll("file").length !== 1 || [...form.keys()].some(key => key !== "file")) {
    throw new AppError("INVALID_INPUT", "Upload one photo at a time.", 400);
  }
  const output = await normalizePhoto(file);
  const id = crypto.randomUUID();
  const path = `${actor.id}/${crypto.randomUUID()}.jpg`;
  const admin = adminClient();
  const { error: uploadError } = await admin.storage.from(BUCKET).upload(path, output, {
    contentType: "image/jpeg", upsert: false, cacheControl: "0",
  });
  if (uploadError) throw unavailable();
  const { error } = await admin.rpc("register_profile_media", {
    p_id: id, p_owner_id: actor.id, p_path: path, p_size_bytes: output.length,
  });
  if (error) {
    // Compensate rather than leave an accessible object without a DB reference.
    const { error: cleanupError } = await admin.storage.from(BUCKET).remove([path]);
    if (cleanupError) throw new AppError("CLEANUP_PENDING", "Upload failed and storage cleanup could not be confirmed. Please contact support before retrying.", 503);
    throw new AppError("UPLOAD_NOT_SAVED", "Photo was not saved. Remove an existing photo if you have six, then retry.", 409);
  }
  return { id };
}

export async function deleteProfileMedia(id: string) {
  const actor = await requireActor();
  await mediaLimit(true);
  if (!UUID.test(id)) throw notFound();
  const admin = adminClient();
  // Revoke first. A storage failure must never restore access to the image.
  const { data, error } = await admin.from("media").update({ deleted_at: new Date().toISOString() })
    .eq("id", id).eq("user_id", actor.id).select("path").maybeSingle();
  if (error) throw unavailable();
  if (!data) return { deleted: true, cleanup_pending: false };
  const { error: storageError } = await admin.storage.from(BUCKET).remove([data.path]);
  if (storageError) return { deleted: false, revoked: true, cleanup_pending: true };
  const { error: deleteError } = await admin.from("media").delete().eq("id", id).eq("user_id", actor.id).not("deleted_at", "is", null);
  return { deleted: !deleteError, revoked: true, cleanup_pending: !!deleteError };
}

export async function streamProfileMedia(id: string) {
  await requireActor();
  const db = await mediaLimit(false);
  if (!UUID.test(id)) throw notFound();
  const admin = adminClient();
  const { data: row, error } = await admin.from("media").select("user_id,path")
    .eq("id", id).is("deleted_at", null).maybeSingle();
  if (error) throw unavailable();
  if (!row) throw notFound();
  const { data: allowed, error: authError } = await db.rpc("can_view_profile_media", { p_owner_id: row.user_id });
  if (authError) throw unavailable();
  if (!allowed) throw notFound();
  const { data: blob, error: downloadError } = await admin.storage.from(BUCKET).download(row.path);
  if (downloadError || !blob) throw notFound();
  // Recheck after I/O so a deletion or block during download denies this response.
  const [{ data: stillAllowed, error: recheckError }, { data: current, error: rowError }] = await Promise.all([
    db.rpc("can_view_profile_media", { p_owner_id: row.user_id }),
    admin.from("media").select("id").eq("id", id).is("deleted_at", null).maybeSingle(),
  ]);
  if (recheckError || rowError) throw unavailable();
  if (!stillAllowed || !current) throw notFound();
  return new Response(blob.stream(), { headers: {
    "Content-Type": "image/jpeg", "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff", "Content-Disposition": 'inline; filename="profile.jpg"',
    "Vary": "Cookie",
  } });
}
