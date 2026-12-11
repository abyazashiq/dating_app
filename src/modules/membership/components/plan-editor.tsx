"use client";
import { useState } from "react";
import { clientApi } from "@/src/core/client-api";
export function PlanEditor() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return <form className="space-y-4" onSubmit={async e => {
    e.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(e.currentTarget);
    try {
      await clientApi("/admin/plans", "POST", { name: form.get("name"), amountPaise: Math.round(Number(form.get("rupees")) * 100), credits: Number(form.get("credits")), activeDays: Number(form.get("days")) });
      setMessage("New demo plan version published. Existing order delivery terms have not changed.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }}>
    <label className="block">Plan name<input className="block rounded-xl border bg-transparent p-3" name="name" defaultValue="A little common ground" maxLength={80} required /></label>
    <label className="block">Simulated price (₹)<input className="block rounded-xl border bg-transparent p-3" name="rupees" type="number" min="0" max="9999" step=".01" defaultValue="599" required /></label>
    <label className="block">Qualified introductions<input className="block rounded-xl border bg-transparent p-3" name="credits" type="number" min="1" max="50" defaultValue="5" required /></label>
    <label className="block">Active delivery days<input className="block rounded-xl border bg-transparent p-3" name="days" type="number" min="1" max="365" defaultValue="90" required /></label>
    <button className="border rounded-xl p-3" disabled={busy}>{busy ? "Saving…" : "Publish new demo plan version"}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
