import { handleApi } from "@/src/core/api";
import { reconcileCredits } from "@/src/modules/connections";
export const POST = handleApi(async () => reconcileCredits());
