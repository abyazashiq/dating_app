"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { PROFILE_IMAGE_MAX_BYTES, PROFILE_IMAGE_SIZE_LABEL } from "@/src/core/media-limits";

type Photo = { id: string; created_at: string; deletion_pending: boolean };
async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...options, cache: "no-store" });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(result.error?.message || "Photo request failed. Try again.");
  return result.data as T;
}

export function ProfileMediaEditor() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    const data = await api<{ photos: Photo[] }>("/api/v1/media/profile");
    setPhotos(data.photos);
  }, []);
  useEffect(() => {
    let active = true;
    api<{ photos: Photo[] }>("/api/v1/media/profile")
      .then(data => { if (active) setPhotos(data.photos); })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : "Could not load photos."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    if (!(file instanceof File) || !file.size || file.size > PROFILE_IMAGE_MAX_BYTES) {
      setError(`Choose one JPEG, PNG or WebP photo up to ${PROFILE_IMAGE_SIZE_LABEL}.`); return;
    }
    setBusy(true); setError(""); setMessage("");
    try {
      await api("/api/v1/media/profile", { method: "POST", body: data });
      form.reset();
      setMessage("Photo saved. Only authorized introductions can view it.");
      await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Upload failed. Try again."); }
    finally { setBusy(false); }
  }
  async function remove(id: string) {
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await api<{ cleanup_pending: boolean }>(`/api/v1/media/${id}`, { method: "DELETE" });
      setMessage(result.cleanup_pending
        ? "Access revoked. Storage cleanup is pending; use Retry deletion."
        : "Photo deleted.");
      await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Deletion failed. Try again."); }
    finally { setBusy(false); }
  }
  return <section aria-labelledby="profile-photos-title" className="space-y-4 rounded-xl border p-5">
    <h2 id="profile-photos-title" className="text-xl font-semibold">Optional profile photos</h2>
    <p className="text-sm text-muted-foreground">Use fictional evaluation images only. Your abstract avatar works without a photo. Up to six JPEG, PNG or WebP images, {PROFILE_IMAGE_SIZE_LABEL} each. Metadata is removed and images are resized.</p>
    {loading && <p role="status">Loading your photos…</p>}
    {error && <div role="alert"><p>{error}</p><button type="button" disabled={busy} onClick={() => {
      setError(""); void refresh().catch(err => setError(err instanceof Error ? err.message : "Could not load photos."));
    }}>Reload photos</button></div>}
    {message && <p role="status">{message}</p>}
    {!loading && !photos.length && <p>No photos uploaded. Your avatar is still available.</p>}
    <ul className="flex flex-wrap gap-4">
      {photos.map(photo => <li key={photo.id} className="space-y-2">
        {photo.deletion_pending ? <p>Photo access revoked</p> : <Image
          src={`/api/v1/media/${photo.id}`} alt="Your uploaded profile photo"
          width={160} height={160} unoptimized className="h-40 w-40 rounded-lg object-cover"
        />}
        <button type="button" disabled={busy} className="block underline" onClick={() => void remove(photo.id)}>
          {photo.deletion_pending ? "Retry deletion" : "Delete photo"}
        </button>
      </li>)}
    </ul>
    <form onSubmit={upload} className="space-y-3">
      <label htmlFor="profile-photo-file" className="block text-sm font-medium">Choose a fictional photo</label>
      <input id="profile-photo-file" type="file" name="file" accept="image/jpeg,image/png,image/webp"
        required disabled={busy || loading} className="block w-full text-sm" />
      <button type="submit" disabled={busy || loading || photos.filter(p => !p.deletion_pending).length >= 6}
        className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50">
        {busy ? "Working…" : "Upload photo"}
      </button>
    </form>
  </section>;
}
