import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/src/core/admin-db";
import { AppError } from "@/src/core/errors";
import { arrangementsSchema, type ArrangementDeclarations } from "./arrangements";

/** Internal recompute seam only: IDs must come from its authorized bounded shortlist. */
export async function loadArrangementDeclarations(ids: string[]): Promise<Map<string, ArrangementDeclarations>> {
  z.array(z.uuid()).max(101).parse(ids);
  const result = new Map<string, ArrangementDeclarations>();
  if (!ids.length) return result;
  const { data, error } = await createAdminClient().from("matching_arrangements")
    .select("user_id,declarations").in("user_id", ids).limit(101);
  if (error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Practical alternatives could not be checked.", 503);
  for (const row of data ?? []) {
    const parsed = arrangementsSchema.safeParse(row.declarations);
    if (parsed.success) result.set(row.user_id, parsed.data);
    // Unknown/future schema never creates consent.
  }
  return result;
}
