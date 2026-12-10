import { handleApi } from "@/src/core/api";
import { saveMyProfile } from "@/src/modules/identity";
import { profileEditSchema } from "@/src/modules/identity/schemas";
export const PATCH = handleApi(async ({ request }) => {
  const { profile, version } = profileEditSchema.parse(await request.json());
  return { version: await saveMyProfile(profile, null, version) };
});
