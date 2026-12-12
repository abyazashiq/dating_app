"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { clientApi } from "@/src/core/client-api";
import type { ProfilePreview } from "../profile-preview";

export function PublicProfilePreview() {
  const [profile, setProfile] = useState<ProfilePreview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    clientApi<ProfilePreview>("/profile-preview").then(value => { if (active) setProfile(value); })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : "Preview unavailable."); });
    return () => { active = false; };
  }, []);
  async function publish(published: boolean) {
    if (!profile) return;
    setBusy(true); setError("");
    try { setProfile(await clientApi<ProfilePreview>("/profile-preview", "POST", { published, version: profile.profileVersion })); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Reload and retry."); }
    finally { setBusy(false); }
  }
  return <section className="space-y-5">
    <p>This is the allowed profile projection—not your private reflection, evidence or dating preferences.
      Only currently authorized recommendations can see it. Fictional evaluation only.</p>
    {error && <p role="alert">{error}</p>}
    {!profile && !error && <p role="status">Loading your profile preview…</p>}
    {profile && <>
      <article className="rounded-2xl border p-6 space-y-4" aria-label="Your allowed profile projection">
        {profile.avatar_media_id && <Image src={`/api/v1/media/${profile.avatar_media_id}`} alt="Your chosen fictional profile image" width={320} height={320} unoptimized />}
        <p>Fictional evaluation profile</p>
        <h2 className="text-2xl">{profile.display_name}, {profile.age}</h2>
        <p>{profile.city}</p><p className="whitespace-pre-wrap">{profile.bio}</p>
        {profile.sharedStory.map(item => <p key={item.topic}><strong>{item.topic}: </strong>{Array.isArray(item.position) ? item.position.join(", ") : item.position}</p>)}
      </article>
      <p>Optional story publishing uses only confirmed, non-conflicting positions you separately marked shareable
        in reflection: interests, creative time, outdoors, weekends, hosting and keeping in touch.
        Restricted topics, notes, evidence and partner acceptance are never published.</p>
      {!profile.storyPublished && <div className="rounded-xl border p-4 space-y-3">
        <h2 className="font-semibold">Optional statements to review before publishing</h2>
        {profile.availableStory.length ? profile.availableStory.map(item => <p key={item.topic}><strong>{item.topic}: </strong>{Array.isArray(item.position) ? item.position.join(", ") : item.position}</p>)
          : <p>No confirmed, shareable allowed statements yet. You can keep your story private.</p>}
      </div>}
      <p>Current story publishing: <strong>{profile.storyPublished ? "on" : "off"}</strong>.
        Changing a shared position updates this projection. Turn publishing off to remove all story statements.</p>
      <button className="rounded-xl border px-5 py-3 min-h-11" disabled={busy} onClick={() => void publish(!profile.storyPublished)}>
        {busy ? "Saving…" : profile.storyPublished ? "Stop publishing story statements" : "Publish my allowed shareable statements"}
      </button>
    </>}
    <p><Link href="/reflection" className="underline" prefetch={false}>Choose or correct shareable positions</Link> · <Link href="/profile" className="underline" prefetch={false}>Edit profile</Link> · <Link href="/profile/arrangements" className="underline" prefetch={false}>Private matching alternatives</Link></p>
  </section>;
}
