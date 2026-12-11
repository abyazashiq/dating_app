import { handleApi } from "@/src/core/api";
import { runPrivacyRetention } from "@/src/modules/trust";
export const POST = handleApi(async ({ actor }) => runPrivacyRetention(actor));
