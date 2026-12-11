import { handleApi } from "@/src/core/api";
import { listOutgoingInterests } from "@/src/modules/connections";
export const GET = handleApi(async () => listOutgoingInterests());
