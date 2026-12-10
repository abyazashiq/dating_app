import { z } from "zod";
import { handleApi } from "@/src/core/api";
import { assertEvaluationConfig } from "@/src/core/config";
import { membership } from "@/src/modules/membership";
const schema = z.object({ planId: z.string().max(100), requestKey: z.string().uuid() });
export const POST = handleApi(async ({ request }) => {
  assertEvaluationConfig();
  const input = schema.parse(await request.json());
  return membership.createOrder(input.planId, input.requestKey);
});
