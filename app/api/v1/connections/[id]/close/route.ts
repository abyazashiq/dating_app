import { handleApi } from "@/src/core/api";
import { closeConnection } from "@/src/modules/connections";
import { uuidSchema } from "@/src/contracts";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handleApi(async () => closeConnection(uuidSchema.parse((await context.params).id)))(request);
}
