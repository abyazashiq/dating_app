import { z } from "zod";
import { handleApi } from "@/src/core/api";
import { unblockUser } from "@/src/modules/trust";
export const DELETE = handleApi(async ({ request }) => {
  // {id} is the blocked member UUID, not the private block-row UUID.
  const id = z.uuid().parse(new URL(request.url).pathname.split("/").at(-1));
  return { unblocked: await unblockUser(id) };
});
