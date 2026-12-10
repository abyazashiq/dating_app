"use client";
import type { Result } from "@/src/contracts";

export async function clientApi<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    method, credentials: "same-origin", cache: "no-store",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json() as Result<T>;
  if (!result.ok) throw new Error(result.error.message);
  return result.data;
}
