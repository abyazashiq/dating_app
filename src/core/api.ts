import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireActor, requireRightsActor } from "./auth";
import { AppError } from "./errors";
import { createClient } from "@/lib/supabase/server";
import type { Actor } from "@/src/contracts";

export { AppError } from "./errors";
type ApiContext = { actor: Actor; request: Request; requestId: string };
async function boundedRequest(request: Request, maxBytes: number): Promise<Request> {
  if (!request.body) return request;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        throw new AppError("PAYLOAD_TOO_LARGE", "This request is too large.", 413);
      }
      chunks.push(chunk.value);
    }
  } finally { reader.releaseLock(); }
  const body = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
  return new Request(request.url, { method: request.method, headers: request.headers, body });
}
export function handleApi<T>(handler: (context: ApiContext) => Promise<T>, options: { maxBodyBytes?: number; auth?: "active" | "rights" } = {}) {
  return async (request: Request) => {
    const requestId = crypto.randomUUID();
    const headers = { "Cache-Control": "private, no-store", "X-Request-Id": requestId };
    try {
      let safeRequest = request;
      if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
        const expected = new URL(process.env.APP_BASE_URL || request.url).origin;
        if (request.headers.get("origin") !== expected) throw new AppError("INVALID_ORIGIN", "Reload this page before trying again.", 403);
        const size = Number(request.headers.get("content-length") || 0);
        if (size > (options.maxBodyBytes ?? 65536)) throw new AppError("PAYLOAD_TOO_LARGE", "This request is too large.", 413);
      }
      const actor = await (options.auth === "rights" ? requireRightsActor() : requireActor());
      if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) safeRequest = await boundedRequest(request, options.maxBodyBytes ?? 65536);
      const db = await createClient();
      const { data: allowed, error } = await db.rpc("check_rate_limit", {
        p_scope: request.method === "GET" ? "http:read" : "http:write",
        p_limit: request.method === "GET" ? 120 : 40,
      });
      if (error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Please try again shortly.", 503);
      if (!allowed) throw new AppError("RATE_LIMITED", "Please wait a moment before trying again.", 429);
      return NextResponse.json({ ok: true, data: await handler({ actor, request: safeRequest, requestId }), requestId }, { headers });
    } catch (error) {
      const known = error instanceof AppError;
      const invalid = error instanceof ZodError || error instanceof SyntaxError;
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
