import { handleApi } from "@/src/core/api";
import { getMyIdentity } from "@/src/modules/identity";
export const GET = handleApi(async () => getMyIdentity());
