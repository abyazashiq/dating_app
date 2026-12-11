import { handleApi } from "@/src/core/api";
import { getPrivacyRequests } from "@/src/modules/trust";
export const GET = handleApi(async () => getPrivacyRequests(), { auth: "rights" });
