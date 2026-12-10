import "server-only";
import { z } from "zod";
import { rpc } from "@/src/core/db";
import { requireParticipant } from "@/src/modules/connections";
import type { GameSnapshot, GameSummary } from "./types";

export const createGameInput = z.object({
  mechanic: z.enum(["mind", "adventure", "story", "perspectives", "life", "new"]),
  requestId: z.uuid(), deeperConsent: z.boolean().default(false),
});
export const gameActionInput = z.object({
  version: z.number().int().positive(), requestId: z.uuid(),
  choice: z.number().int().min(0).max(3).optional(),
  prediction: z.number().int().min(0).max(3).nullable().optional(),
  deeperConsent: z.boolean().optional(),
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
  return rpc<GameSnapshot>("create_game", { p_connection_id: connectionId, p_mechanic: data.mechanic, p_request_id: data.requestId, p_deeper_consent: data.deeperConsent });
}
export async function getGame(gameId: string) {
  return rpc<GameSnapshot>("get_game", { p_game_id: z.uuid().parse(gameId) });
}
export async function actOnGame(gameId: string, action: string, input: unknown, roundId?: string) {
  const data = gameActionInput.parse(input);
  return rpc<GameSnapshot>("game_action", {
    p_game_id: z.uuid().parse(gameId), p_action: action === "join" ? data.decision ?? "join" : action,
    p_version: data.version, p_request_id: data.requestId,
    p_payload: { ...data, ...(roundId ? { roundId: z.uuid().parse(roundId) } : {}) },
  });
}
