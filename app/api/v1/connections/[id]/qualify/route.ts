import { handleApi } from "@/src/core/api";
import { qualifyConnection } from "@/src/modules/connections";
import { uuidSchema } from "@/src/contracts";
import { z } from "zod";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handleApi(async ({ request }) => {
    const input = z.object({ confirmed: z.boolean() }).parse(await request.json());
    return qualifyConnection(uuidSchema.parse((await context.params).id), input.confirmed);
  })(request);
}
