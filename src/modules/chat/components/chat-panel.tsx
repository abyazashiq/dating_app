"use client";
import { useEffect, useRef, useState } from "react";
import { clientApi } from "@/src/core/client-api";
import type { Message } from "../types";
import { reconcileMessages, type MessageState } from "../message-state";
import { useVisiblePolling } from "./use-visible-polling";

/** A keyed session prevents late responses/drafts from crossing connection IDs. */
export function ChatPanel(props: { connectionId: string; active: boolean }) {
  return <ChatSession key={props.connectionId} {...props} />;
}
function ChatSession({ connectionId, active }: { connectionId: string; active: boolean }) {
  const [state, setState] = useState<MessageState>({ messages: [], drafts: [] });
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [hasOlder, setHasOlder] = useState(false);
  const [catchingUp, setCatchingUp] = useState(false);
  const [olderBusy, setOlderBusy] = useState(false);
  const alive = useRef(true);
  const inFlight = useRef(new Set<string>());
  // This cursor advances only through history reads, NEVER through send responses.
  const cursor = useRef<Pick<Message, "created_at" | "id"> | null>(null);
  const initialized = useRef(false);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  function merge(items: Message[]) {
    if (alive.current) setState(previous => reconcileMessages(previous, items, connectionId));
  }
  const polling = useVisiblePolling(async isCurrent => {
    if (!initialized.current) {
      const items = await clientApi<Message[]>(`/connections/${connectionId}/messages`);
      if (!alive.current || !isCurrent()) return;
      merge(items); cursor.current = items.at(-1) ?? { created_at: "1970-01-01T00:00:00.000Z", id: "00000000-0000-0000-0000-000000000000" };
      initialized.current = true; setLoading(false); setHasOlder(items.length === 50);
      return;
    }
    // At most 500 messages per tick; retain cursor and continue on the next tick.
    for (let page = 0; page < 10; page++) {
      const last = cursor.current;
      const query = last ? `?afterTime=${encodeURIComponent(last.created_at)}&afterId=${last.id}` : "";
      const items = await clientApi<Message[]>(`/connections/${connectionId}/messages${query}`);
      if (!alive.current || !isCurrent()) return;
      merge(items);
      if (items.length) cursor.current = items.at(-1)!;
      setCatchingUp(items.length === 50);
      if (items.length < 50) break;
    }
  });
  async function older() {
    const first = state.messages[0];
    if (!first || olderBusy) return;
    setOlderBusy(true);
    try {
      const items = await clientApi<Message[]>(`/connections/${connectionId}/messages?beforeTime=${encodeURIComponent(first.created_at)}&beforeId=${first.id}`);
      if (!alive.current) return;
      merge(items); setHasOlder(items.length === 50); setError("");
    } catch (e) { if (alive.current) setError(e instanceof Error ? e.message : "Try again."); }
    finally { if (alive.current) setOlderBusy(false); }
  }
  async function send(id: string, text: string, retry = false) {
    if (!active || !text.trim() || inFlight.current.has(id)) return;
    inFlight.current.add(id); setError("");
    setState(previous => ({ ...previous, drafts: retry
      ? previous.drafts.map(d => d.clientId === id ? { ...d, status: "pending" } : d)
      : [...previous.drafts, { clientId: id, connectionId, body: text.trim(), createdAt: new Date().toISOString(), status: "pending" }] }));
    if (!retry) setBody("");
    try {
      const message = await clientApi<Message>(`/connections/${connectionId}/messages`, "POST", { clientMessageId: id, body: text });
      merge([{ ...message, is_own: true }]);
    } catch (e) {
      if (alive.current) {
        setError(e instanceof Error ? e.message : "Try again.");
        setState(previous => ({ ...previous, drafts: previous.drafts.map(d => d.clientId === id ? { ...d, status: "failed" } : d) }));
      }
    } finally { inFlight.current.delete(id); }
  }
  return <section className="space-y-4" aria-label="Private conversation">
    <p>Say what feels right. You can skip activities and keep talking.</p>
    {loading && !polling.error && <p role="status">Loading conversation…</p>}
    {hasOlder && <button className="underline min-h-11" disabled={olderBusy} onClick={older}>Load earlier messages</button>}
    <ol className="space-y-3" aria-label="Messages">
      {state.messages.map(m => <li className="border rounded-2xl p-4" key={m.is_own ? m.client_message_id : m.id}>
        <p className="whitespace-pre-wrap break-words">{m.body}</p>
        <time className="text-xs" dateTime={m.created_at}>{new Date(m.created_at).toLocaleString()}</time>
      </li>)}
      {state.drafts.map(d => <li className="border rounded-2xl p-4" key={d.clientId}>
        <p className="whitespace-pre-wrap break-words">{d.body}</p>
        <p role="status">{d.status === "pending" ? "Sending…" : "Not confirmed sent. Retry safely with the same message ID."}</p>
        {d.status === "failed" && active && <button className="underline min-h-11" onClick={() => send(d.clientId, d.body, true)}>Retry message</button>}
      </li>)}
    </ol>
    {!loading && !state.messages.length && !state.drafts.length && <p>This space is yours to begin. What made you curious about each other?</p>}
    {catchingUp && <p role="status">Catching up on conversation history…</p>}
    {(error || polling.error) && <p role="alert">{error || polling.error}</p>}
    {active ? <form className="space-y-3" onSubmit={e => { e.preventDefault(); void send(crypto.randomUUID(), body); }}>
      <label className="block" htmlFor={`message-${connectionId}`}>Your message</label>
      <textarea id={`message-${connectionId}`} className="w-full rounded-xl border bg-transparent p-3" maxLength={2000} rows={3} value={body} onChange={e => setBody(e.target.value)} required />
      <button className="border rounded-xl px-5 py-3" disabled={!body.trim()}>Send message</button>
    </form> : <p>New messages are unavailable. Refresh introduction status to check this connection’s current access.</p>}
    <button className="underline min-h-11" disabled={polling.refreshing} onClick={() => void polling.refresh()}>Refresh conversation</button>
  </section>;
}
