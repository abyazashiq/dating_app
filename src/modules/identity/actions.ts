"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AppError } from "@/src/core/errors";
import { saveMyProfile, setMyConsent } from "./service";
import { CONSENT_VERSION, profileSchema, preferencesSchema } from "./schemas";

export type SaveState = { ok: boolean; message: string; version?: number };
export async function saveIdentityAction(_state: SaveState, form: FormData): Promise<SaveState> {
  try {
    const profile = profileSchema.parse({
      display_name: form.get("display_name"), bio: form.get("bio"), city_id: form.get("city_id"),
      gender: form.get("gender"), intention: form.get("intention"), avatar_seed: form.get("avatar_seed"),
    });
    const preferences = preferencesSchema.parse({
      min_age: Number(form.get("min_age")), max_age: Number(form.get("max_age")),
      genders: form.getAll("genders"), city_ids: form.getAll("city_ids"), intentions: form.getAll("intentions"),
    });
    const version = await saveMyProfile(profile, preferences, Number(form.get("version")));
    revalidatePath("/onboarding"); revalidatePath("/profile");
    return { ok: true, message: "Profile and preferences saved.", version };
  } catch (error) {
    return { ok: false, message: error instanceof z.ZodError ? "Check your profile and select at least one gender, region and intention. Ages must be between 18 and 120." : error instanceof AppError ? error.message : "Could not save. Please retry." };
  }
}
export async function saveOptionalConsentAction(_state: SaveState, form: FormData): Promise<SaveState> {
  try {
    await setMyConsent({ purpose: form.get("purpose"), version: CONSENT_VERSION, granted: form.get("granted") === "on" });
    revalidatePath("/profile");
    return { ok: true, message: "Consent choice saved. Withdrawal applies to future processing; already anonymous releases cannot be recalled." };
  } catch (error) {
    return { ok: false, message: error instanceof AppError ? error.message : "Consent choice could not be saved. Please retry." };
  }
}
