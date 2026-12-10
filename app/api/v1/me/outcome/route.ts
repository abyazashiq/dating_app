import { handleApi } from "@/src/core/api";
import { recordOutcome } from "@/src/modules/connections";
import { z } from "zod";
export const POST = handleApi(async ({ request }) => {
  const { category } = z.object({ category: z.enum(["found_connection", "exploring", "taking_break", "dissatisfied", "other", "prefer_not_to_say"]) }).parse(await request.json());
  return recordOutcome(category);
});
