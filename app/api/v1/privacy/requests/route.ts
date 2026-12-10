import { handleApi } from "@/src/core/api";
import { getSettings } from "@/src/modules/trust";
export const GET = handleApi(async ({ actor }) => (await getSettings(actor)).requests);
