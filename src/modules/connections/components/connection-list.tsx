"use client";
import { useState } from "react";
import Link from "next/link";
import { clientApi } from "@/src/core/client-api";
import { useVisiblePolling } from "@/src/modules/chat/ui";
import type { ConnectionSummary, OutgoingInterest } from "../types";
export function ConnectionList() {
  const [connections, setConnections] = useState<ConnectionSummary[] | null>(null);
  const [error, setError] = useState("");
  const [interests, setInterests] = useState<OutgoingInterest[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const polling = useVisiblePolling(async isCurrent => {
    const [spaces, outgoing] = await Promise.all([
      clientApi<ConnectionSummary[]>("/connections"),
      clientApi<OutgoingInterest[]>("/connections/interests"),
    ]);
    if (isCurrent()) { setConnections(spaces); setInterests(outgoing); }
  });
  async function withdraw(item: OutgoingInterest) {
    setBusy(item.id); setError("");
    try {
      const result = await clientApi<{ status: string }>(`/connections/interests/${item.id}/withdraw`, "POST", { recommendationId: item.recommendationId });
      if (result.status === "accepted") setError("A mutual connection was created before withdrawal. You can end it from its shared space.");
      await polling.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
    finally { setBusy(null); }
  }
  return <section className="space-y-5">
    <p>Conversation is included. No game or introduction confirmation is required to keep talking.</p>
    {(error || polling.error) && <p role="alert">{error || polling.error}</p>}
    {!connections && !polling.error && <p role="status">Loading shared spaces…</p>}
    <button className="underline min-h-11" disabled={polling.refreshing} onClick={() => void polling.refresh()}>Refresh connections and interests</button>
    <section className="space-y-3" aria-labelledby="pending-interests">
      <h2 className="text-xl" id="pending-interests">Your outgoing interests</h2>
      <p>Interest is private, not romantic acceptance. Incoming interests are not shown; both people choose independently from their own eligible recommendations.</p>
      <p>Only your latest 100 outgoing records are shown. Withdrawal does not use credits or tell someone why.</p>
      {interests?.length === 0 && <p>No pending outgoing interests.</p>}
      {interests?.map((item, index) => <article className="border rounded-2xl p-4" key={item.id}>
        <h3>{item.displayName ?? `Outgoing interest ${index + 1}`}</h3>
        <p>{item.status === "pending" ? "Awaiting an independent mutual choice" : item.status === "stale" ? "No longer available — refresh discovery for current possibilities" : item.status === "expired" ? "Expired — no introduction was created" : "Withdrawn"}</p>
        <p>Sent <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time></p>
        {item.expiresAt && <p>Recommendation expires <time dateTime={item.expiresAt}>{new Date(item.expiresAt).toLocaleString()}</time></p>}
        {(item.status === "pending" || item.status === "stale") && <button className="underline min-h-11" disabled={busy !== null} onClick={() => withdraw(item)}>Withdraw interest</button>}
      </article>)}
    </section>
    {connections?.length === 0 && <p>No mutual connections yet. <Link className="underline" href="/discover">Explore a few possibilities</Link>.</p>}
    {connections?.map(c => <article className="border rounded-2xl p-5" key={c.id}>
      <h2 className="text-xl"><Link className="underline" href={`/connections/${c.id}`}>{c.display_name}</Link></h2><p>{c.state} · fictional evaluation profile</p>
    </article>)}
  </section>;
}
