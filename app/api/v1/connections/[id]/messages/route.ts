import { handleApi } from "@/src/core/api";
import { getMessages, getMessagesAfter, sendMessage } from "@/src/modules/chat";
import { uuidSchema } from "@/src/contracts";
import { z } from "zod";
type Context = { params: Promise<{ id: string }> };
export async function GET(request: Request, context: Context) {
  return handleApi(async () => {
    const url = new URL(request.url);
     const cursor = z.object({ beforeTime: z.string().datetime().optional(), beforeId: uuidSchema.optional(),
       afterTime: z.string().datetime().optional(), afterId: uuidSchema.optional() })
       .refine(v => Boolean(v.beforeTime) === Boolean(v.beforeId))
       .refine(v => Boolean(v.afterTime) === Boolean(v.afterId))
       .refine(v => !(v.afterTime && v.beforeTime))
       .parse(Object.fromEntries(["beforeTime", "beforeId", "afterTime", "afterId"].map(key => [key, url.searchParams.get(key) ?? undefined])));
     const id = uuidSchema.parse((await context.params).id);
     return cursor.afterTime && cursor.afterId
       ? getMessagesAfter(id, cursor.afterTime, cursor.afterId)
       : getMessages(id, cursor.beforeTime, cursor.beforeId);
  })(request);
}
export async function POST(request: Request, context: Context) {
  return handleApi(async ({ request }) => {
    const input = z.object({ clientMessageId: uuidSchema, body: z.string().trim().min(1).max(2000) }).parse(await request.json());
    return sendMessage(uuidSchema.parse((await context.params).id), input.clientMessageId, input.body);
  })(request);
}
