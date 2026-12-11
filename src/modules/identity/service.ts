import "server-only";
import { requireActor, requireRightsActor } from "@/src/core/auth";
import { setResearchConsent } from "@/src/modules/research";
import { AppError } from "@/src/core/errors";
import { readIdentity, persistProfile, persistConsent } from "./repository";
import { consentSchema, preferencesSchema, profileSchema, type Profile, type Preferences } from "./schemas";

export async function getMyIdentity() {
  const actor = await requireActor();
  return readIdentity(actor.id);
}
export async function requireOnboardedAccount() {
  const snapshot = await getMyIdentity();
  const age = ageInYears(snapshot.account.dob);
  if (age === null || age < 18 || !snapshot.account.onboarding_complete || !snapshot.profile || !snapshot.preferences) {
    throw new AppError("ONBOARDING_REQUIRED", "Complete adult eligibility, profile and preferences first.", 403);
  }
  return snapshot;
}
export async function saveMyProfile(profile: Profile | null, preferences: Preferences | null, version: number) {
  await requireActor();
  if (!Number.isInteger(version) || version < 0) throw new AppError("INVALID_VERSION", "Reload your profile.", 400);
  if (!profile && !preferences) throw new AppError("INVALID_INPUT", "No profile changes supplied.", 400);
  return persistProfile(profile ? profileSchema.parse(profile) : null, preferences ? preferencesSchema.parse(preferences) : null, version);
}
export async function setMyConsent(input: unknown) {
  const value = consentSchema.parse(input);
  await requireRightsActor();
  if (value.purpose === "research") await setResearchConsent(value.granted, value.version);
  else await persistConsent(value.purpose, value.version, value.granted);
  return { saved: true };
}
export function ageInYears(dob: string, now = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const date = new Date(`${dob}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dob || date > now) return null;
  let age = now.getUTCFullYear() - date.getUTCFullYear();
  if (now.getUTCMonth() < date.getUTCMonth() || (now.getUTCMonth() === date.getUTCMonth() && now.getUTCDate() < date.getUTCDate())) age--;
  return age;
}
/** Projection only. Caller MUST first authorize a current recommendation/connection. */
export function projectAllowedProfile(profile: Profile, dob: string) {
  return {
    display_name: profile.display_name, city_id: profile.city_id, bio: profile.bio,
    intention: profile.intention, avatar_seed: profile.avatar_seed, age: ageInYears(dob),
    fictional: true as const,
  };
}
/** Reciprocal hard preferences only; not a matching score or access authorization. */
export function reciprocalPreferencesAllow(
  a: { profile: Profile; preferences: Preferences; dob: string },
  b: { profile: Profile; preferences: Preferences; dob: string },
) {
  const allows = (viewer: typeof a, candidate: typeof b) => {
    const age = ageInYears(candidate.dob);
    return age !== null && age >= 18 && age >= viewer.preferences.min_age && age <= viewer.preferences.max_age
      && viewer.preferences.genders.includes(candidate.profile.gender)
      && viewer.preferences.city_ids.includes(candidate.profile.city_id)
      && viewer.preferences.intentions.includes(candidate.profile.intention);
  };
  return allows(a, b) && allows(b, a);
}
