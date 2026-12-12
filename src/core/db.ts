import "server-only";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "./errors";
import type { FunctionCall } from "./database-types";

/** T is the domain-owned result assertion; the generated schema checks the call. */
export async function rpc<T = unknown>(...[name, args]: FunctionCall): Promise<T> {
  const db = await createClient();
  const { data, error } = await db.rpc(name, args);
  if (error) {
    const codes: Record<string, [string, number]> = {
      INSUFFICIENT_SUPPLY: ["There is not enough available activity for your search yet.", 409],
      NOT_READY: ["Complete the required parts of your story first.", 403],
      NOT_ACTIVATED: ["Activate an eligible demo membership to enter discovery.", 403],
      NO_CREDITS: ["No introduction credits are currently available.", 409],
      CAPACITY_FULL: ["This introduction is not available right now. Refresh discovery.", 409],
      CONNECTION_CLOSED: ["This shared space is no longer active.", 409],
      NOT_FOUND: ["This item is unavailable.", 404],
      STALE_STATE: ["This page changed. Refresh before trying again.", 409],
      DEMO_ONLY: ["Only simulated evaluation payments are enabled.", 403],
      RATE_LIMITED: ["Please wait a moment before trying again.", 429],
      PARTICIPATION_REQUIRED: ["Wait until you have both participated in a conversation or optional activity before confirming.", 409],
    };
    const found = Object.keys(codes).find(code => error.message.includes(code));
    if (found) throw new AppError(found, codes[found][0], codes[found][1]);
    throw new AppError("DEPENDENCY_UNAVAILABLE", "The saved state could not be updated. Refresh and try again.", 503);
  }
  return data as T;
}
