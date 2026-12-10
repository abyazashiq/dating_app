import "server-only";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";
import type { IdentitySnapshot, Profile, Preferences } from "./schemas";

export async function readIdentity(userId: string): Promise<IdentitySnapshot> {
  const db = await createClient();
  const [account, profile, preferences, consents, regions] = await Promise.all([
    db.from("accounts").select("id,role,mode,cohort,status,dob,onboarding_complete,discovery_state,profile_version,last_active").eq("id", userId).single(),
    db.from("member_profiles").select("display_name,city_id,bio,gender,intention,avatar_seed").eq("user_id", userId).maybeSingle(),
    db.from("partner_preferences").select("min_age,max_age,genders,city_ids,intentions").eq("user_id", userId).maybeSingle(),
    db.from("consents").select("purpose,version,granted_at,withdrawn_at").eq("user_id", userId),
    db.from("regions").select("id,name").eq("active", true).order("name"),
  ]);
  if ([account, profile, preferences, consents, regions].some(result => result.error)) {
    throw new AppError("IDENTITY_UNAVAILABLE", "Your saved profile could not be loaded. Please retry.", 503);
  }
  return {
    account: account.data, profile: profile.data, preferences: preferences.data,
    consents: consents.data ?? [], regions: regions.data ?? [],
  } as IdentitySnapshot;
}

export async function persistProfile(profile: Profile | null, preferences: Preferences | null, version: number): Promise<number> {
  const db = await createClient();
  const { data, error } = await db.rpc("identity_save_profile", {
    p_profile: profile, p_preferences: preferences, p_version: version,
  });
  if (error) throw new AppError("PROFILE_NOT_SAVED", "Could not save. Reload to check for newer changes and confirm all fields.", 409);
  return data as number;
}

export async function persistConsent(purpose: string, version: string, granted: boolean): Promise<void> {
  const db = await createClient();
  const { error } = await db.rpc("identity_set_consent", {
    p_purpose: purpose, p_version: version, p_granted: granted,
  });
  if (error) throw new AppError("CONSENT_NOT_SAVED", "Consent could not be saved. Please retry.", 409);
}
