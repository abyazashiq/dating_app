import { handleApi } from "@/src/core/api";
import { refreshAvailability } from "@/src/modules/matching";
export const POST = handleApi(async ({ actor }) => refreshAvailability(actor));
