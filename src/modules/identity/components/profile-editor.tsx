"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { avatarSeeds, genders, intentions, type IdentitySnapshot } from "../schemas";
import { saveIdentityAction } from "../actions";
import { FictionalAvatar } from "./avatar";
import { AgeRange } from "./age-range";
import { ArrowRight, Eye, Save } from "lucide-react";

const selectStyle = "mt-2 block min-h-12 w-full rounded-xl border border-border bg-background p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
const choiceStyle = "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm transition-colors hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:font-medium focus-within:ring-2 focus-within:ring-ring";
export function ProfileEditor({ snapshot }: { snapshot: IdentitySnapshot }) {
  const [state, action, pending] = useActionState(saveIdentityAction, { ok: false, message: "" });
  const profile = snapshot.profile;
  const prefs = snapshot.preferences;
  return <div className="space-y-8">
    <header className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Your story</p>
      <h1 className="font-serif text-3xl">{snapshot.account.onboarding_complete ? "Your profile, your choices" : "Start with what matters to you"}</h1>
      <p className="max-w-xl text-sm text-muted-foreground">Your date of birth and preferences stay private. Matches may see your display name, age, broad region, bio, intention and abstract avatar. Self-attestation is not identity verification.</p>
      <p className="text-sm text-muted-foreground">Required fields help us check mutual eligibility. Your bio and optional permissions are your choice.</p>
      <Link href="/profile/preview" className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:bg-accent focus-visible:outline focus-visible:outline-2"><Eye aria-hidden="true" size={16} />Preview your profile</Link>
    </header>
    <form action={action} className="space-y-8">
      <input type="hidden" name="version" value={state.version ?? snapshot.account.profile_version} />
      <fieldset className="grid gap-5 rounded-2xl border bg-card p-5 sm:grid-cols-2 sm:p-7">
        <legend className="px-2 font-semibold">Profile essentials</legend>
        <label className="text-sm">Display name <span className="text-xs text-muted-foreground">· Required</span><Input name="display_name" required maxLength={60} defaultValue={profile?.display_name ?? ""} /></label>
        <label className="text-sm">Broad region <span className="text-xs text-muted-foreground">· Required</span><select name="city_id" required defaultValue={profile?.city_id ?? ""} className={selectStyle}><option value="" disabled>Choose a region</option>{snapshot.regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <label className="text-sm">Gender <span className="text-xs text-muted-foreground">· Required</span><select name="gender" required defaultValue={profile?.gender ?? ""} className={selectStyle}><option value="" disabled>Choose your description</option>{genders.map(g => <option key={g}>{g}</option>)}</select></label>
        <label className="text-sm">Relationship intention <span className="text-xs text-muted-foreground">· Required</span><select name="intention" required defaultValue={profile?.intention ?? ""} className={selectStyle}><option value="" disabled>Choose your intention</option>{intentions.map(i => <option key={i}>{i}</option>)}</select></label>
        <label className="text-sm sm:col-span-2">A little about you <span className="text-xs text-muted-foreground">· Optional</span><textarea name="bio" maxLength={1000} rows={4} className={selectStyle} defaultValue={profile?.bio ?? ""} /><span className="text-xs text-muted-foreground">Up to 1,000 characters. Leave this blank if you prefer. Don’t include contact details or sensitive private information.</span></label>
        <fieldset className="sm:col-span-2"><legend className="mb-3 text-sm">Choose an original abstract avatar <span className="text-xs text-muted-foreground">· Required</span></legend><div className="flex flex-wrap gap-3">{avatarSeeds.map(seed => <label key={seed} className={`${choiceStyle} flex-col`}><FictionalAvatar seed={seed} /><span><input type="radio" name="avatar_seed" value={seed} defaultChecked={(profile?.avatar_seed ?? "sunrise") === seed} required /> {seed}</span></label>)}</div></fieldset>
      </fieldset>
      <fieldset className="space-y-6 rounded-2xl border bg-card p-5 sm:p-7">
        <legend className="px-2 font-semibold">Who you’re open to meeting</legend>
        <p className="text-sm text-muted-foreground">Eligibility is reciprocal: both people’s stated preferences must allow the other. No optional research consent affects eligibility.</p>
        <AgeRange minimum={prefs?.min_age ?? 18} maximum={prefs?.max_age ?? 120} />
        <fieldset><legend className="mb-3 text-sm">Genders <span className="text-xs text-muted-foreground">· Required, choose at least one</span></legend><div className="flex flex-wrap gap-2">{genders.map(g => <label key={g} className={choiceStyle}><input type="checkbox" className="h-4 w-4 accent-primary" name="genders" value={g} defaultChecked={prefs?.genders.includes(g) ?? false} /> {g}</label>)}</div></fieldset>
        <fieldset><legend className="mb-3 text-sm">Regions <span className="text-xs text-muted-foreground">· Required, choose at least one</span></legend><div className="flex flex-wrap gap-2">{snapshot.regions.map(r => <label key={r.id} className={choiceStyle}><input type="checkbox" className="h-4 w-4 accent-primary" name="city_ids" value={r.id} defaultChecked={prefs?.city_ids.includes(r.id) ?? false} /> {r.name}</label>)}</div></fieldset>
        <fieldset><legend className="mb-3 text-sm">Intentions <span className="text-xs text-muted-foreground">· Required, choose at least one</span></legend><div className="flex flex-wrap gap-2">{intentions.map(i => <label key={i} className={choiceStyle}><input type="checkbox" className="h-4 w-4 accent-primary" name="intentions" value={i} defaultChecked={prefs?.intentions.includes(i) ?? false} /> {i}</label>)}</div></fieldset>
      </fieldset>
      {state.message && <p role={state.ok ? "status" : "alert"} className="rounded-lg border p-3 text-sm">{state.message}</p>}
      <div className="flex flex-col gap-3 rounded-2xl border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
        <Button disabled={pending} type="submit" className="min-h-12 rounded-full px-6"><Save aria-hidden="true" size={16} />{pending ? "Saving…" : "Save profile and preferences"}</Button>
        {(state.ok || snapshot.account.onboarding_complete) && <Link href="/assessment" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border bg-background px-5 text-sm font-medium hover:bg-accent focus-visible:outline focus-visible:outline-2">Continue to self-discovery<ArrowRight aria-hidden="true" size={16} /></Link>}
      </div>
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
