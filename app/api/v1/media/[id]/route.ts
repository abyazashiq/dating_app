import { handleApi } from "@/src/core/api";
import { AppError } from "@/src/core/errors";
import { deleteProfileMedia, streamProfileMedia } from "@/src/modules/chat/media";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const requestId = crypto.randomUUID();
  try {
    const response = await streamProfileMedia((await context.params).id);
    response.headers.set("X-Request-Id", requestId);
    return response;
  } catch (error) {
    const known = error instanceof AppError;
    return Response.json({
      ok: false, error: {
        code: known ? error.code : "INTERNAL_ERROR",
        message: known ? error.message : "The photo could not be loaded. Try again.",
      }, requestId,
    }, { status: known ? error.status : 500, headers: {
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
      "X-Request-Id": requestId, "Vary": "Cookie",
    } });
  }
}

export async function DELETE(request: Request, context: Context) {
  return handleApi(async () => deleteProfileMedia((await context.params).id))(request);
}
