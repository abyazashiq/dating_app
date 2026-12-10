import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireActor } from "./auth";
import { AppError } from "./errors";
import { createClient } from "@/lib/supabase/server";
import type { Actor } from "@/src/contracts";

export { AppError } from "./errors";
type ApiContext = { actor: Actor; request: Request; requestId: string };
export function handleApi<T>(handler: (context: ApiContext) => Promise<T>) {
  return async (request: Request) => {
    const requestId = crypto.randomUUID();
    const headers = { "Cache-Control": "private, no-store", "X-Request-Id": requestId };
    try {
      if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
        const expected = new URL(process.env.APP_BASE_URL || request.url).origin;
        if (request.headers.get("origin") !== expected) throw new AppError("INVALID_ORIGIN", "Reload this page before trying again.", 403);
        const size = Number(request.headers.get("content-length") || 0);
        if (size > 65536) throw new AppError("PAYLOAD_TOO_LARGE", "This request is too large.", 413);
      }
      const actor = await requireActor();
      const db = await createClient();
      const { data: allowed, error } = await db.rpc("check_rate_limit", {
        p_scope: `${request.method}:${new URL(request.url).pathname}`.slice(0, 200),
        p_limit: request.method === "GET" ? 120 : 40,
      });
      if (error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Please try again shortly.", 503);
      if (!allowed) throw new AppError("RATE_LIMITED", "Please wait a moment before trying again.", 429);
      return NextResponse.json({ ok: true, data: await handler({ actor, request, requestId }), requestId }, { headers });
    } catch (error) {
      const known = error instanceof AppError;
      const invalid = error instanceof ZodError;
      return NextResponse.json({
        ok: false,
        error: {
          code: known ? error.code : invalid ? "INVALID_INPUT" : "INTERNAL_ERROR",
          message: known ? error.message : invalid ? "Check the supplied fields." : "The request could not be completed. Try again.",
        },
        requestId,
      }, { status: known ? error.status : invalid ? 400 : 500, headers });
    }
  };
}
