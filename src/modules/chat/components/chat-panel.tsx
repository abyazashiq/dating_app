"use client";
import { useEffect, useRef, useState } from "react";
import { clientApi } from "@/src/core/client-api";
import type { Message } from "../types";
export function ChatPanel({ connectionId, active }: { connectionId: string; active: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState<{ id: string; body: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasOlder, setHasOlder] = useState(false);
  const mounted = useRef(true);
  function merge(items: Message[], prepend = false) {
    setMessages(existing => {
      const map = new Map((prepend ? [...items, ...existing] : [...existing, ...items]).map(m => [m.id, m]));
      return [...map.values()].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
    });
  }
  useEffect(() => {
    mounted.current = true;
    let timer: ReturnType<typeof setTimeout>, backoff = 7000;
    async function poll() {
      if (!mounted.current) return;
      if (document.visibilityState === "visible") {
        try {
          const items = await clientApi<Message[]>(`/connections/${connectionId}/messages`);
          if (!mounted.current) return;
          merge(items); setLoading(false); setError(""); setHasOlder(items.length === 50); backoff = 7000;
        } catch (e) {
          if (!mounted.current) return;
          setError(e instanceof Error ? e.message : "Refresh to try again."); setLoading(false); backoff = Math.min(60000, backoff * 2);
        }
      }
      if (mounted.current) timer = setTimeout(poll, backoff);
    }
    void poll();
    return () => { mounted.current = false; clearTimeout(timer); };
  }, [connectionId]);
  async function refresh() {
    try { merge(await clientApi<Message[]>(`/connections/${connectionId}/messages`)); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
  }
  async function older() {
    if (!messages[0]) return;
    try {
      const first = messages[0];
      const items = await clientApi<Message[]>(`/connections/${connectionId}/messages?beforeTime=${encodeURIComponent(first.created_at)}&beforeId=${first.id}`);
      merge(items, true); setHasOlder(items.length === 50);
    } catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
  }
  async function send(id: string, text: string) {
    if (!text.trim()) return;
    setSending(true); setError(""); setFailed(null);
    try {
      merge([await clientApi<Message>(`/connections/${connectionId}/messages`, "POST", { clientMessageId: id, body: text })]);
      setBody("");
    } catch (e) { setError(e instanceof Error ? e.message : "Try again."); setFailed({ id, body: text }); }
    setSending(false);
  }
  return <section className="space-y-4" aria-label="Private conversation">
    <p>Say what feels right. You can skip activities and keep talking.</p>
    {loading && <p role="status">Loading conversation…</p>}
    {hasOlder && <button className="underline min-h-11" onClick={older}>Load earlier messages</button>}
    <ol className="space-y-3" aria-label="Messages">{messages.map(m => <li className="border rounded-2xl p-4" key={m.id}>
      <p className="whitespace-pre-wrap break-words">{m.body}</p><time className="text-xs" dateTime={m.created_at}>{new Date(m.created_at).toLocaleString()}</time>
    </li>)}</ol>
    {!loading && !messages.length && <p>This space is yours to begin. What made you curious about each other?</p>}
    {sending && <p role="status">Sending your message…</p>}
    {error && <p role="alert">{error}</p>}
    {failed && <div className="border p-3"><p>Not sent: {failed.body}</p><button className="underline min-h-11" disabled={sending} onClick={() => send(failed.id, failed.body)}>Retry same message</button></div>}
    {active ? <form className="space-y-3" onSubmit={e => { e.preventDefault(); void send(crypto.randomUUID(), body); }}>
      <label className="block" htmlFor="message">Your message</label><textarea id="message" className="w-full rounded-xl border bg-transparent p-3" maxLength={2000} rows={3} value={body} onChange={e => setBody(e.target.value)} required />
      <button className="border rounded-xl px-5 py-3" disabled={sending || !body.trim()}>Send message</button>
    </form> : <p>This connection is closed. New messages and activities are unavailable.</p>}
    <button className="underline min-h-11" onClick={refresh}>Refresh conversation</button>
  </section>;
}
