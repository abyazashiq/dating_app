import "server-only";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";

export type SharedStory = { topic: string; position: string | string[] };
export type ProfilePreview = {
  display_name: string; age: number; city: string; bio: string; avatar_seed: string;
  avatar_media_id: string | null; fictional: true; storyPublished: boolean;
  sharedStory: SharedStory[]; availableStory: SharedStory[]; profileVersion: number;
};
export async function getProfilePreview(): Promise<ProfilePreview> {
  const db = await createClient();
  const { data, error } = await db.rpc("get_own_profile_preview");
  if (error) throw new AppError("PROFILE_UNAVAILABLE", "Save your profile before opening its preview.", 409);
  return data as ProfilePreview;
}
export async function setStoryPublished(input: unknown): Promise<ProfilePreview> {
  const value = z.object({ published: z.boolean(), version: z.number().int().nonnegative() }).strict().parse(input);
  const db = await createClient();
  const { data, error } = await db.rpc("set_public_story", { p_published: value.published, p_version: value.version });
  if (error) throw new AppError("STALE_PROFILE", "Reload your preview and retry. No newer profile changes were overwritten.", 409);
  return data as ProfilePreview;
}
