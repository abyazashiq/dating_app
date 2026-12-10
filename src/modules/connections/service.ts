import "server-only";
import { AppError } from "@/src/core/errors";
import { rpc } from "@/src/core/db";
export async function requireParticipant(connectionId: string, active = true) {
  const allowed = await rpc<boolean>("can_access_connection", { p_connection_id: connectionId, p_require_active: active });
  if (!allowed) throw new AppError("NOT_FOUND", "This shared space is unavailable.", 404);
}
export * from "./repository";
