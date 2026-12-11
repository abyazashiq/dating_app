import { z } from "zod";
import { handleApi, AppError } from "@/src/core/api";
import { assertEvaluationConfig } from "@/src/core/config";
import { rpc } from "@/src/core/db";
const schema = z.object({ name: z.string().trim().min(1).max(80), amountPaise: z.number().int().min(0).max(999900), credits: z.number().int().min(1).max(50), activeDays: z.number().int().min(1).max(365) });
export const POST = handleApi(async ({ actor, request }) => {
  assertEvaluationConfig();
  if (actor.role !== "admin") throw new AppError("FORBIDDEN", "Only a designated administrator can change demo plans.", 403);
  const input = schema.parse(await request.json());
  return rpc("configure_demo_plan", { p_name: input.name, p_amount_paise: input.amountPaise, p_credits: input.credits, p_active_days: input.activeDays });
});
