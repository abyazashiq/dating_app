"use client";
import { useState } from "react";
import Link from "next/link";
import { clientApi } from "@/src/core/client-api";
import type { Availability } from "../types";
export function AvailabilityView() {
  const [state, setState] = useState<Availability | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function refresh() {
    setBusy(true); setMessage("");
    try { setState(await clientApi<Availability>("/availability/refresh", "POST", {})); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }
  async function wait() {
    try { await clientApi("/waitlist", "POST", {}); setMessage("You’re on the evaluation waiting list. No payment is needed."); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Try again."); }
  }
  return <section className="space-y-5">
    <p>Before membership, we check reciprocal preferences, available capacity and recent activity. All profiles in this evaluation environment are fictional.</p>
    <p>This is an estimate of available introductions, not people interested in you. Availability changes; payment is not a reservation.</p>
    <button className="border rounded-xl px-5 py-3" disabled={busy} onClick={refresh}>{busy ? "Checking…" : "Check current availability"}</button>
    {state && <article className="border rounded-2xl p-5 space-y-4"><h2 className="text-xl">{state.label}</h2>
      {!state.ready ? <Link className="underline" href="/reflection">Finish the initial assessment or review your matching essentials</Link> :
        state.sufficient ? <Link className="underline" href="/membership">See the one-time demo package</Link> :
        <><p>We’re not accepting membership for your search yet. No checkout is available.</p><button className="border rounded-xl px-4 py-3" onClick={wait}>Join the waiting list</button></>}
      <p className="text-sm">Last checked {new Date(state.computedAt).toLocaleString()}</p>
    </article>}
    {message && <p role="status">{message}</p>}
  </section>;
}
