import { handleApi } from "@/src/core/api";
import { getReports, moderate, moderationSchema } from "@/src/modules/trust";
export const GET = handleApi(async ({ actor }) => getReports(actor));
export const POST = handleApi(async ({ actor, request }) => moderate(actor, moderationSchema.parse(await request.json())));
