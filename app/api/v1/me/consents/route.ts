import { handleApi } from "@/src/core/api";
import { setMyConsent } from "@/src/modules/identity";
export const POST = handleApi(async ({ request }) => setMyConsent(await request.json()), { auth: "rights" });
