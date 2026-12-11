"use client";
import Link from "next/link";
import { useState } from "react";
import { privateRequest } from "./request";

/** Standalone rights surface: intentionally outside the active-member layout. */
export function PrivacyRights() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [topics, setTopics] = useState<Array<{ purpose: string; active: boolean }> | null>(null);
  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    try { setMessage(JSON.stringify(await action(), null, 2)); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Please try again."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-2xl space-y-6 p-6">
    <h1 className="font-serif text-3xl">Your privacy rights</h1>
    <p>Sign in to export your own data, withdraw research or optional topic consent, view request status or request deletion. These rights remain available during suspension or restriction; dating access is not restored.</p>
    <p>Deleted accounts cannot use stale sessions. Keep your deletion request ID for operator follow-up. Completion is verified separately; uncertain uploads can delay cleanup.</p>
    <Link href="/login" className="underline">Sign in</Link> · <Link href="/legal/privacy" className="underline">Privacy notice and contact</Link>
    <fieldset disabled={busy} className="space-y-4">
      <section className="space-y-3" aria-label="Optional topic withdrawal">
        <button className="underline min-h-11" onClick={() => run(async () => {
          const data = await privateRequest<Array<{ purpose: string; active: boolean }>>("/api/v1/privacy/topics");
          setTopics(data); return "Optional topic permissions loaded.";
        })}>View optional topic permissions</button>
        {topics?.length === 0 && <p>No optional topic permissions are recorded.</p>}
        {topics?.filter(topic => topic.active).map(topic => <div key={topic.purpose} className="rounded border p-3">
          <p>{topic.purpose.replace("assessment:", "").replaceAll(".", " · ")}</p>
          <button className="underline min-h-11" onClick={() => run(async () => {
            const result = await privateRequest<{ topics: Array<{ purpose: string; active: boolean }> }>("/api/v1/privacy/topics", "POST", { purpose: topic.purpose });
            setTopics(result.topics); return "Topic permission withdrawn. Its raw answers, evidence and corrections were removed.";
          })}>Withdraw and remove this topic’s answers</button>
        </div>)}
      </section>
      <div className="flex flex-wrap gap-4">
        <button className="underline min-h-11" onClick={() => run(() => privateRequest("/api/v1/privacy/requests"))}>Refresh request status</button>
        <button className="underline min-h-11" onClick={() => run(() => privateRequest("/api/v1/research/consent"))}>Research choice and history</button>
        <button className="underline min-h-11" onClick={() => run(() => privateRequest("/api/v1/research/consent", "POST", { active: false, version: "2026-12-11" }))}>Withdraw research consent</button>
        <button className="underline min-h-11" onClick={() => run(async () => {
          const data = await privateRequest("/api/v1/privacy/export", "POST");
          const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
          const link = document.createElement("a"); link.href = url; link.download = "common-ground-own-data.json";
          link.click(); URL.revokeObjectURL(url); return "Own-data export downloaded. Partner information is redacted.";
        })}>Download own-data export</button>
      </div>
      <label className="block">Password for deletion<input className="block rounded border p-2" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
      <label className="block">Type DELETE MY ACCOUNT<input className="block rounded border p-2" autoComplete="off" value={confirmation} onChange={e => setConfirmation(e.target.value)} /></label>
      <button className="rounded border p-3" disabled={!password || confirmation !== "DELETE MY ACCOUNT"} onClick={() => run(async () => {
        try { return await privateRequest("/api/v1/privacy/deletion", "POST", { password, confirmation }); }
        finally { setPassword(""); setConfirmation(""); }
      })}>Hide account and request deletion</button>
    </fieldset>
    {message && <pre role="status" className="whitespace-pre-wrap break-words rounded border p-4">{message}</pre>}
  </main>;
}
