export type ConnectionSummary = {
  id: string; display_name: string; state: "reserved" | "qualified" | "closed" | "blocked" | "expired";
  state_version: number; created_at: string; ownConfirmation: boolean | null;
};
export type ConnectionDetail = ConnectionSummary & { partnerId: string; fictional: true; reciprocalParticipation: boolean };
export type OutgoingInterest = {
  id: string; recommendationId: string | null; displayName: string | null; createdAt: string; expiresAt: string | null;
  status: "pending" | "stale" | "expired" | "withdrawn";
};
