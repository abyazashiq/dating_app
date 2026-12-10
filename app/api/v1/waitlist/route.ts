import { handleApi } from "@/src/core/api";
import { joinWaitlist } from "@/src/modules/matching";
export const POST = handleApi(async () => joinWaitlist());
