import { z } from "zod";
import { handleApi } from "@/src/core/api";
import { recordOutcome } from "@/src/modules/research";
export const POST = handleApi(async ({ request }) => {
  const input = z.object({ outcome: z.enum(["positive", "dissatisfied", "unknown"]) }).strict().parse(await request.json());
  return recordOutcome(input.outcome);
});
