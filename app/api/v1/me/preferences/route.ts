import { handleApi } from "@/src/core/api";
import { saveMyProfile } from "@/src/modules/identity";
import { preferencesEditSchema } from "@/src/modules/identity/schemas";
export const PUT = handleApi(async ({ request }) => {
  const { preferences, version } = preferencesEditSchema.parse(await request.json());
  return { version: await saveMyProfile(null, preferences, version) };
});
