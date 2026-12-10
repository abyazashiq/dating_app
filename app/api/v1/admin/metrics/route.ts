import { handleApi } from "@/src/core/api";
import { getOperationalMetrics } from "@/src/modules/research";
export const GET = handleApi(async ({ actor }) => getOperationalMetrics(actor));
