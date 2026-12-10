import { handleApi } from "@/src/core/api";
import { membership } from "@/src/modules/membership";
import { uuidSchema } from "@/src/contracts";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handleApi(async () => membership.cancelOrder(uuidSchema.parse((await context.params).id)))(request);
}
