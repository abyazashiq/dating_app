import { handleApi } from "@/src/core/api";
import { getResearchConsent, setResearchConsent, researchConsentSchema } from "@/src/modules/research";
export const GET = handleApi(async ({ actor }) => getResearchConsent(actor));
export const POST = handleApi(async ({ request }) => {
  const input = researchConsentSchema.parse(await request.json());
  return setResearchConsent(input.active, input.version);
});
