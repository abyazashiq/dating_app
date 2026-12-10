import { handleApi } from "@/src/core/api";
import { getConnection } from "@/src/modules/connections";
import { uuidSchema } from "@/src/contracts";
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return handleApi(async () => getConnection(uuidSchema.parse((await context.params).id)))(request);
}
