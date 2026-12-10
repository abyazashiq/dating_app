import { handleApi } from "@/src/core/api";
import { blockUser, unblockUser, targetSchema } from "@/src/modules/trust";
export const POST = handleApi(async ({ request }) => blockUser(targetSchema.parse(await request.json()).targetId));
export const DELETE = handleApi(async ({ request }) => ({ unblocked: await unblockUser(targetSchema.parse(await request.json()).targetId) }));
