"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { avatarSeeds, genders, intentions, type IdentitySnapshot } from "../schemas";
import { saveIdentityAction } from "../actions";
import { FictionalAvatar } from "./avatar";

const selectStyle = "mt-2 block w-full rounded-md border bg-background p-2";
export function ProfileEditor({ snapshot }: { snapshot: IdentitySnapshot }) {
  const [state, action, pending] = useActionState(saveIdentityAction, { ok: false, message: "" });
  const profile = snapshot.profile;
  const prefs = snapshot.preferences;
  return <div className="space-y-8">
    <header className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Fictional evaluation profile</p>
      <h1 className="font-serif text-3xl">{snapshot.account.onboarding_complete ? "Your profile, your choices" : "Start with what matters to you"}</h1>
      <p className="max-w-xl text-sm text-muted-foreground">Your date of birth and preferences stay private. Matches may see your display name, age, broad region, bio, intention and abstract avatar. Self-attestation is not identity verification.</p>
      <p className="text-sm text-muted-foreground">Required fields help us check mutual eligibility. Your bio and optional permissions are your choice.</p>
      <Link href="/profile/preview" className="text-sm underline">Preview the profile others may see</Link>
    </header>
    <form action={action} className="space-y-8">
      <input type="hidden" name="version" value={state.version ?? snapshot.account.profile_version} />
      <fieldset className="grid gap-5 rounded-xl border p-5 sm:grid-cols-2">
        <legend className="px-2 font-semibold">Profile essentials</legend>
        <label className="text-sm">Display name <span className="text-xs text-muted-foreground">· Required</span><Input name="display_name" required maxLength={60} defaultValue={profile?.display_name ?? ""} /></label>
        <label className="text-sm">Broad region <span className="text-xs text-muted-foreground">· Required</span><select name="city_id" required defaultValue={profile?.city_id ?? ""} className={selectStyle}><option value="" disabled>Choose a region</option>{snapshot.regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <label className="text-sm">Gender <span className="text-xs text-muted-foreground">· Required</span><select name="gender" required defaultValue={profile?.gender ?? ""} className={selectStyle}><option value="" disabled>Choose your description</option>{genders.map(g => <option key={g}>{g}</option>)}</select></label>
        <label className="text-sm">Relationship intention <span className="text-xs text-muted-foreground">· Required</span><select name="intention" required defaultValue={profile?.intention ?? ""} className={selectStyle}><option value="" disabled>Choose your intention</option>{intentions.map(i => <option key={i}>{i}</option>)}</select></label>
        <label className="text-sm sm:col-span-2">A little about you <span className="text-xs text-muted-foreground">· Optional</span><textarea name="bio" maxLength={1000} rows={4} className={selectStyle} defaultValue={profile?.bio ?? ""} /><span className="text-xs text-muted-foreground">Up to 1,000 characters. Leave this blank if you prefer. Don’t include contact details or sensitive private information.</span></label>
        <fieldset className="sm:col-span-2"><legend className="mb-3 text-sm">Choose an original abstract avatar <span className="text-xs text-muted-foreground">· Required</span></legend><div className="flex flex-wrap gap-4">{avatarSeeds.map(seed => <label key={seed} className="flex cursor-pointer flex-col items-center gap-2 text-xs"><FictionalAvatar seed={seed} /><span><input type="radio" name="avatar_seed" value={seed} defaultChecked={(profile?.avatar_seed ?? "sunrise") === seed} required /> {seed}</span></label>)}</div></fieldset>
      </fieldset>
      <fieldset className="space-y-5 rounded-xl border p-5">
        <legend className="px-2 font-semibold">Who you’re open to meeting</legend>
        <p className="text-sm text-muted-foreground">Eligibility is reciprocal: both people’s stated preferences must allow the other. No optional research consent affects eligibility.</p>
        <div className="grid grid-cols-2 gap-4"><label className="text-sm">Minimum age <span className="text-xs text-muted-foreground">· Required</span><Input name="min_age" type="number" min={18} max={120} required defaultValue={prefs?.min_age ?? 18} /></label><label className="text-sm">Maximum age <span className="text-xs text-muted-foreground">· Required</span><Input name="max_age" type="number" min={18} max={120} required defaultValue={prefs?.max_age ?? 120} /></label></div>
        <fieldset><legend className="mb-2 text-sm">Genders <span className="text-xs text-muted-foreground">· Required, choose at least one</span></legend><div className="flex flex-wrap gap-4">{genders.map(g => <label key={g} className="text-sm"><input type="checkbox" name="genders" value={g} defaultChecked={prefs?.genders.includes(g) ?? false} /> {g}</label>)}</div></fieldset>
        <fieldset><legend className="mb-2 text-sm">Regions <span className="text-xs text-muted-foreground">· Required, choose at least one</span></legend><div className="flex flex-wrap gap-4">{snapshot.regions.map(r => <label key={r.id} className="text-sm"><input type="checkbox" name="city_ids" value={r.id} defaultChecked={prefs?.city_ids.includes(r.id) ?? false} /> {r.name}</label>)}</div></fieldset>
        <fieldset><legend className="mb-2 text-sm">Intentions <span className="text-xs text-muted-foreground">· Required, choose at least one</span></legend><div className="flex flex-wrap gap-4">{intentions.map(i => <label key={i} className="text-sm"><input type="checkbox" name="intentions" value={i} defaultChecked={prefs?.intentions.includes(i) ?? false} /> {i}</label>)}</div></fieldset>
      </fieldset>
      {state.message && <p role={state.ok ? "status" : "alert"} className="rounded-lg border p-3 text-sm">{state.message}</p>}
      <div className="flex flex-wrap items-center gap-5"><Button disabled={pending} type="submit">{pending ? "Saving…" : "Save profile and preferences"}</Button>{(state.ok || snapshot.account.onboarding_complete) && <Link href="/assessment" className="text-sm underline">Continue to self-discovery</Link>}</div>
    </form>
    <section className="space-y-5 border-t pt-6"><h2 className="font-serif text-2xl">Optional permissions</h2>
      <p className="text-sm text-muted-foreground">Off by default. Saying no has no service penalty. Private answers, chats, contact details and portraits are not sold. Research uses approved aggregates only; future processing stops after withdrawal.</p>
      <p><Link href="/settings#research" className="text-sm underline">Manage research choice and its complete history in Settings</Link></p>
      <p className="text-sm">Sensitive permissions are specific to each assessment pack. Manage or withdraw them in Chapters; withdrawal there removes that pack’s answers and evidence. No broad profile permission controls those packs.</p>
      <Link href="/assessment" className="text-sm underline">Manage optional topic packs</Link>
      <details className="text-sm"><summary className="cursor-pointer">Your required consent records</summary><ul className="mt-3 space-y-2">{snapshot.consents.filter(c => !["research", "sensitive_topics"].includes(c.purpose)).map(c => <li key={`${c.purpose}:${c.version}`}>{c.purpose} · {c.version} · {c.withdrawn_at ? `withdrawn ${c.withdrawn_at}` : `granted ${c.granted_at}`}</li>)}</ul></details>
    </section>
  </div>;
}
