import { handleApi } from "@/src/core/api";
import { reportUser, reportSchema } from "@/src/modules/trust";
export const POST = handleApi(async ({ request }) => reportUser(reportSchema.parse(await request.json())));
