import { z } from "zod";
import { handleApi } from "@/src/core/api";
import { DemoPaymentProvider } from "@/src/modules/membership";
import { uuidSchema } from "@/src/contracts";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handleApi(async ({ actor, request }) => {
    const { requestKey } = z.object({ requestKey: uuidSchema }).parse(await request.json());
    return new DemoPaymentProvider().completeDemo({
      orderId: uuidSchema.parse((await context.params).id), actorId: actor.id, idempotencyKey: requestKey,
    });
  })(request);
}
