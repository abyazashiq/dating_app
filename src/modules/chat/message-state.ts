import type { Message } from "./types";
export type DraftMessage = {
  clientId: string; connectionId: string; body: string; createdAt: string;
  status: "pending" | "failed";
};
export type MessageState = { messages: Message[]; drafts: DraftMessage[] };
export const compareMessages = (a: Message, b: Message) =>
  a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id);
/** Server echoes replace only this actor's matching UUID, never another sender's. */
export function reconcileMessages(state: MessageState, incoming: Message[], connectionId: string): MessageState {
  const safe = incoming.filter(m => m.connection_id === connectionId);
  const confirmed = new Set(safe.filter(m => m.is_own).map(m => m.client_message_id));
  const messages = new Map(state.messages.filter(m => m.connection_id === connectionId).map(m => [m.id, m]));
  for (const m of safe) messages.set(m.id, m);
  return {
    messages: [...messages.values()].sort(compareMessages),
    drafts: state.drafts.filter(d => d.connectionId === connectionId && !confirmed.has(d.clientId)),
  };
}
