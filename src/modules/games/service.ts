import "server-only";
import { z } from "zod";
import { rpc } from "@/src/core/db";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";
import { requireParticipant } from "@/src/modules/connections";
import type { GameSnapshot, GameSummary } from "./types";
import type { FunctionArgs } from "@/src/core/database-types";

async function gameMutation(...[name, args]:
  [name: "create_game", args: FunctionArgs<"create_game">] |
  [name: "game_action", args: FunctionArgs<"game_action">]
): Promise<GameSnapshot> {
  const db = await createClient();
  const { data, error } = await db.rpc(name, args);
  if (error) {
    if (error.message.includes("RATE_LIMITED")) throw new AppError("RATE_LIMITED", "Please wait a minute before updating activities again.", 429);
    if (error.message.includes("NOT_FOUND")) throw new AppError("NOT_FOUND", "This activity is unavailable.", 404);
    if (error.message.includes("STALE_STATE")) throw new AppError("STALE_STATE", "This activity changed. Refresh before trying again.", 409);
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Refresh your saved activity and try again.", 503);
  }
  return data as GameSnapshot;
}
export const createGameInput = z.object({
  mechanic: z.enum(["mind", "adventure", "story", "perspectives", "life", "new"]),
  requestId: z.uuid(), deeperConsent: z.boolean().default(false), publicTopicsConsent: z.boolean().default(false),
});
export const gameActionInput = z.object({
  version: z.number().int().positive(), requestId: z.uuid(),
  choice: z.number().int().min(0).max(3).optional(),
  prediction: z.number().int().min(0).max(3).nullable().optional(),
  deeperConsent: z.boolean().optional(),
  publicTopicsConsent: z.boolean().optional(),
  body: z.string().trim().min(1).max(1000).optional(),
  kind: z.enum(["why", "arrangement", "perspective", "recommendation"]).optional(),
  decision: z.enum(["join", "decline"]).optional(),
});
export async function listGames(connectionId: string) {
  z.uuid().parse(connectionId);
  await requireParticipant(connectionId);
  return rpc<GameSummary[]>("list_games", { p_connection_id: connectionId });
}
export async function createGame(connectionId: string, input: unknown) {
  z.uuid().parse(connectionId);
  await requireParticipant(connectionId);
  const data = createGameInput.parse(input);
  return gameMutation("create_game", { p_connection_id: connectionId, p_mechanic: data.mechanic, p_request_id: data.requestId, p_deeper_consent: data.deeperConsent, p_public_topics_consent: data.publicTopicsConsent });
}
export async function getGame(gameId: string) {
  return rpc<GameSnapshot>("get_game", { p_game_id: z.uuid().parse(gameId) });
}
export async function actOnGame(gameId: string, action: string, input: unknown, roundId?: string) {
  const data = gameActionInput.parse(input);
  return gameMutation("game_action", {
    p_game_id: z.uuid().parse(gameId), p_action: action === "join" ? data.decision ?? "join" : action,
    p_version: data.version, p_request_id: data.requestId,
    p_payload: { ...data, ...(roundId ? { roundId: z.uuid().parse(roundId) } : {}) },
  });
}
