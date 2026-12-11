import { handleApi } from "@/src/core/api";
import { uuidSchema } from "@/src/contracts";
import { withdrawInterest } from "@/src/modules/connections";
import { z } from "zod";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handleApi(async ({ request }) => {
    const input = z.object({ recommendationId: uuidSchema.nullable() }).parse(await request.json());
    return withdrawInterest(uuidSchema.parse((await context.params).id), input.recommendationId);
  })(request);
}
