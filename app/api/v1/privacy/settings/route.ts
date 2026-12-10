import { handleApi } from "@/src/core/api";
import { getSettings, updateSettings, settingsSchema } from "@/src/modules/trust";
import { getResearchConsent } from "@/src/modules/research";
export const GET = handleApi(async ({ actor }) => ({
  ...await getSettings(actor), research: await getResearchConsent(actor),
}));
export const POST = handleApi(async ({ request }) => updateSettings(settingsSchema.parse(await request.json())));
