import { handleApi } from "@/src/core/api";
import { deletionSchema, requestOwnDeletion } from "@/src/modules/trust";
export const POST = handleApi(async ({ actor, request }) => {
  const input = deletionSchema.parse(await request.json());
  return requestOwnDeletion(actor, input.password);
}, { auth: "rights" });
