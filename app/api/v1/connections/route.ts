import { handleApi } from "@/src/core/api";
import { listConnections } from "@/src/modules/connections";
export const GET = handleApi(async () => listConnections());
