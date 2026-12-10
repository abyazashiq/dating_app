import { handleApi } from "@/src/core/api";
import { getResearchDashboard, releaseResearchDashboard } from "@/src/modules/research";
export const GET = handleApi(async ({ actor }) => getResearchDashboard(actor));
export const POST = handleApi(async ({ actor }) => releaseResearchDashboard(actor));
