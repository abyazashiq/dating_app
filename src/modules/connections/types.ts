export type ConnectionSummary = {
  id: string; display_name: string; state: "reserved" | "qualified" | "closed" | "blocked" | "expired";
  state_version: number; created_at: string; ownConfirmation: boolean | null;
};
export type ConnectionDetail = ConnectionSummary & { partnerId: string; fictional: true; reciprocalParticipation: boolean };
