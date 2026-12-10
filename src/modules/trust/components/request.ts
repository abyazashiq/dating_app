"use client";
import type { Result } from "@/src/contracts";

export async function privateRequest<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  if (!navigator.onLine) throw new Error("You are offline. Reconnect before making changes.");
  const response = await fetch(url, {
    method, cache: "no-store", credentials: "same-origin",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result: Result<T> = await response.json();
  if (!result.ok) throw new Error(result.error.message);
  return result.data;
}
