"use client";
import { useState } from "react";
import Link from "next/link";
import { clientApi } from "@/src/core/client-api";
import { ChatPanel, useVisiblePolling } from "@/src/modules/chat/ui";
import { GameList, GameDiscoveries } from "@/src/modules/games/ui";
import type { ConnectionDetail } from "../types";

export function ConnectionSpace({ id }: { id: string }) {
  return <ConnectionSession key={id} id={id} />;
}
function ConnectionSession({ id }: { id: string }) {
  const [connection, setConnection] = useState<ConnectionDetail | null>(null);
  const [accessValid, setAccessValid] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [section, setSection] = useState<"chat" | "activities" | "discoveries">("chat");
  const polling = useVisiblePolling(async isCurrent => {
    try {
      const current = await clientApi<ConnectionDetail>(`/connections/${id}`);
      if (isCurrent()) { setConnection(current); setAccessValid(true); }
    } catch (e) {
      // Disable new actions on failed authorization/read without unmounting chat
      // and losing pending UUIDs during a transient network interruption.
      if (isCurrent()) setAccessValid(false);
      throw e;
    }
  });
  async function qualify(confirmed: boolean) {
    setBusy(true); setError("");
    try { setConnection(await clientApi<ConnectionDetail>(`/connections/${id}/qualify`, "POST", { confirmed })); }
    catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }
  async function close() {
    if (!window.confirm("End this connection? New messages and activities will stop. Unused reserved credits are released.")) return;
    setBusy(true);
    try { await clientApi(`/connections/${id}/close`, "POST", {}); setConnection(await clientApi<ConnectionDetail>(`/connections/${id}`)); }
    catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }
  const active = accessValid && (connection?.state === "reserved" || connection?.state === "qualified");
  async function refreshStatus() {
    setBusy(true); setError("");
    try { setConnection(await clientApi<ConnectionDetail>(`/connections/${id}`)); setAccessValid(true); }
    catch (e) { setAccessValid(false); setError(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }
  return <section className="space-y-6">
    {(error || polling.error) && <p role="alert">{error || polling.error}</p>}
    {!connection && !error && !polling.error && <p role="status">Loading your shared space…</p>}
    {!connection && polling.error && <button className="underline min-h-11" disabled={polling.refreshing} onClick={() => void polling.refresh()}>Retry shared space</button>}
    {connection && <>
      <header className="space-y-2"><h1 className="text-3xl">You & {connection.display_name}</h1><p>Fictional evaluation connection · {connection.state}</p>
        <button className="underline min-h-11" disabled={busy} onClick={refreshStatus}>Refresh introduction status</button></header>
      <nav className="flex flex-wrap gap-5" aria-label="Shared space sections">
        <button className="underline min-h-11" aria-pressed={section === "chat"} onClick={() => setSection("chat")}>Chat</button>
        <button className="underline min-h-11" aria-pressed={section === "activities"} onClick={() => setSection("activities")}>Activities</button>
        <button className="underline min-h-11" aria-pressed={section === "discoveries"} onClick={() => setSection("discoveries")}>Discoveries</button>
      </nav>
      <div id="conversation" hidden={section !== "chat"}><ChatPanel connectionId={id} active={Boolean(active)} /></div>
      {section === "activities" && (active ? <GameList connectionId={id} /> : <p>New activities are unavailable in this closed connection.</p>)}
      {section === "discoveries" && (active ? <GameDiscoveries connectionId={id} /> : <p>This connection is closed. Shared activity access is no longer available.</p>)}
      {active && <section className="border rounded-2xl p-5 space-y-4">
        <h2 className="text-xl">Have you had an initial conversation?</h2>
        <p>After both of you participate in chat or an optional activity, independent confirmation from both uses one reserved credit each. Participation alone never uses credits. A game is never required. Saying “not yet” does not restrict chat or reveal your answer.</p>
        {!connection.reciprocalParticipation && <p>No reciprocal participation is recorded yet. Keep talking in whatever way feels comfortable, then refresh introduction status when you want to confirm.</p>}
        <p>Your confirmation: {connection.ownConfirmation === null ? "Not answered" : connection.ownConfirmation ? "Yes" : "Not yet"}</p>
        {connection.state !== "qualified" && <div className="flex flex-wrap gap-3">
          <button className="border rounded-xl px-4 py-3" disabled={busy || !connection.reciprocalParticipation} onClick={() => qualify(true)}>Yes, we’ve connected</button>
          <button className="border rounded-xl px-4 py-3" disabled={busy} onClick={() => qualify(false)}>Not yet</button>
        </div>}
        <button className="underline min-h-11" disabled={busy} onClick={close}>End this connection</button>
      </section>}
      <p><Link className="underline" href={`/settings?connection=${id}&member=${connection.partnerId}`}>Safety, block or report</Link> · <Link className="underline" href="/settings">Pause new discovery</Link></p>
    </>}
  </section>;
}
