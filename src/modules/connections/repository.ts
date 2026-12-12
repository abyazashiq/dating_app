import "server-only";
import { rpc } from "@/src/core/db";
import type { ConnectionSummary, ConnectionDetail, OutgoingInterest } from "./types";
export const listOutgoingInterests = () => rpc<OutgoingInterest[]>("list_outgoing_interests");
export const withdrawInterest = (id: string, recommendationId: string | null) =>
  // Generated PostgreSQL argument types omit nullability. SQL deliberately uses
  // IS DISTINCT FROM for this nullable historical recommendation (migration 121100).
  // Preserve that exact wire value; do not substitute a different recommendation.
  rpc<{ id: string; status: string }>("withdraw_interest", { p_interest_id: id, p_recommendation_id: recommendationId as string });
export const listConnections = () => rpc<ConnectionSummary[]>("list_connections");
export const getConnection = (id: string) => rpc<ConnectionDetail>("get_connection", { p_connection_id: id });
export const expressInterest = (id: string, action: "interest" | "pass") =>
  rpc<{ connectionId: string | null }>("respond_recommendation", { p_recommendation_id: id, p_action: action });
export const qualifyConnection = (id: string, confirmed: boolean) =>
  rpc<ConnectionDetail>("qualify_connection", { p_connection_id: id, p_confirmed: confirmed });
export const closeConnection = (id: string) => rpc("close_connection", { p_connection_id: id });
export const setDiscovery = (state: "active" | "paused" | "exited") => rpc("set_discovery_mode", { p_state: state });
export const recordOutcome = (category: string) => rpc("record_outcome", { p_category: category });
export const reconcileCredits = () => rpc("reconcile_reservations");
