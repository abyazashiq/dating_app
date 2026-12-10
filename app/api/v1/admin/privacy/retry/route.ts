import { z } from "zod";
import { handleApi } from "@/src/core/api";
import { retryDeletion } from "@/src/modules/trust";
export const POST = handleApi(async ({ actor, request }) => {
  const input = z.object({ requestId: z.uuid() }).strict().parse(await request.json());
  return retryDeletion(actor, input.requestId);
});
