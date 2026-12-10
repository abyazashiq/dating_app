"use client";
import { useState } from "react";
import type { ResearchDashboard as Dashboard } from "../types";
export function ResearchDashboard({ initial }: { initial: Dashboard }) {
  const [data, setData] = useState(initial);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function release() {
    setBusy(true); setStatus("Requesting the approved aggregate release…");
    try {
      const response = await fetch("/api/v1/admin/research", { method: "POST", cache: "no-store" });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error.message);
      setData(result.data); setStatus("Approved snapshot loaded. Releases are limited to one every 24 hours.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Release unavailable. Try again later."); }
    finally { setBusy(false); }
  }
  return <section className="rounded-2xl border p-6 space-y-5">
    <h2 className="font-serif text-2xl">Willingness to relocate</h2>
    <p>Isolated cohort: <strong>{data.cohort}</strong>. These are authored fictional responses, not app-member answers, research participants or business traction.</p>
    <p>Only one approved binary partition. Every displayed cell and its complement must contain at least 30 consenting fixtures. No filters, cross-tabs or individual download.</p>
    {!data.cells.length ? <p>No aggregate has been released. Request a snapshot to compute actual fixture counts.</p> :
      <dl className="grid gap-4 sm:grid-cols-2">{data.cells.map(cell => <div key={cell.label} className="rounded-xl border p-5">
        <dt>{cell.label === "open" ? "Open to relocating" : "Not sure or not open"}</dt>
        <dd className="mt-3 font-serif text-4xl">{cell.suppressed ? "Suppressed" : cell.count}</dd>
      </div>)}</dl>}
    <p>{data.releasedAt ? `Snapshot: ${new Date(data.releasedAt).toLocaleString()}` : "No snapshot yet."}</p>
    <p className="text-sm text-muted-foreground">{data.notice} External research release requires expert review and stronger privacy protection.</p>
    <button className="min-h-11 rounded-lg border px-4 py-2 disabled:opacity-50" disabled={busy} onClick={release}>Request approved snapshot</button>
    {status && <p role="status">{status}</p>}
  </section>;
}
