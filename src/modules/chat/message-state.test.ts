import assert from "node:assert/strict";
import { reconcileMessages, type MessageState } from "./message-state";
import type { Message } from "./types";
const message = (id: string, connection = "one", own = true): Message => ({
  id, connection_id: connection, sender_id: own ? "me" : "them", client_message_id: "client-uuid",
  body: "Fictional message", created_at: "2026-12-11T12:00:00Z", kind: "text", related_round_id: null, is_own: own,
});
const initial: MessageState = {
  messages: [], drafts: [{ clientId: "client-uuid", connectionId: "one", body: "Fictional message", createdAt: "", status: "failed" }],
};
assert.equal(reconcileMessages(initial, [message("other", "two")], "one").drafts.length, 1);
assert.equal(reconcileMessages(initial, [message("peer", "one", false)], "one").drafts.length, 1);
const echo = reconcileMessages(initial, [message("server")], "one");
assert.equal(echo.drafts.length, 0, "A history echo reconciles a failed/unknown send by client UUID");
assert.equal(echo.messages.length, 1);
assert.deepEqual(reconcileMessages(echo, [message("server")], "one"), echo, "POST/history duplicate produces one bubble");
assert.deepEqual(reconcileMessages(initial, [message("two", "two")], "two").drafts, [], "No drafts cross connections");
const sameTime = reconcileMessages(echo, [message("aaa"), message("zzz")], "one");
assert.deepEqual(sameTime.messages.map(m => m.id), ["aaa", "server", "zzz"]);
console.log("PASS: optimistic UUID reconciliation, failed-send echo, dedup, sender/connection isolation and stable ties");
