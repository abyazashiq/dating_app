import { handleApi } from "@/src/core/api";
import { expressInterest } from "@/src/modules/connections";
import { uuidSchema } from "@/src/contracts";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handleApi(async () => expressInterest(uuidSchema.parse((await context.params).id), "interest"))(request);
}
