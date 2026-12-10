import { handleApi } from "@/src/core/api";
import { readNotification } from "@/src/modules/chat";
import { uuidSchema } from "@/src/contracts";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handleApi(async () => readNotification(uuidSchema.parse((await context.params).id)))(request);
}
