import { z } from "zod";
import { handleApi } from "@/src/core/api";
import { moderate, moderationSchema } from "@/src/modules/trust";
export const POST = handleApi(async ({ actor, request }) => {
  const reportId = z.uuid().parse(new URL(request.url).pathname.split("/").at(-2));
  const body = moderationSchema.omit({ reportId: true }).parse(await request.json());
  return moderate(actor, { reportId, ...body });
});
