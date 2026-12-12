"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { privateRequest } from "./request";
import styles from "./panel.module.css";

type Settings = {
  blocks: Array<{ id: string; blocked_id: string; created_at: string }>;
  reports: Array<{ id: string; category: string; status: string }>;
  requests: Array<{ id: string; kind: string; status: string }>;
  preferences: { notifications_enabled: boolean; focus_mode: boolean };
  research: { current: { active: boolean }; history: Array<{ active: boolean; version: string; created_at: string }> };
};
export function SettingsPanel() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Loading your private settings…");
  const [notifications, setNotifications] = useState(true);
  const [focus, setFocus] = useState(false);
  const [pause, setPause] = useState(false);
  const [research, setResearch] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [deleted, setDeleted] = useState(false);
  const [deletionComplete, setDeletionComplete] = useState(false);
  async function refresh() {
    const data = await privateRequest<Settings>("/api/v1/privacy/settings");
    setSettings(data); setNotifications(data.preferences.notifications_enabled);
    setFocus(data.preferences.focus_mode); setResearch(data.research.current.active);
  }
  useEffect(() => {
    let active = true;
    privateRequest<Settings>("/api/v1/privacy/settings").then(data => {
      if (!active) return;
      setSettings(data); setNotifications(data.preferences.notifications_enabled);
      setFocus(data.preferences.focus_mode); setResearch(data.research.current.active);
      setStatus("");
    }).catch(error => { if (active) setStatus(error instanceof Error ? error.message : "Settings could not be loaded."); });
    return () => { active = false; };
  }, []);
  async function run(action: () => Promise<string>) {
    setBusy(true); setStatus("Saving…");
    try { setStatus(await action()); }
    catch (error) { setStatus(error instanceof Error ? error.message : "This action could not be completed."); }
    finally { setBusy(false); }
  }
  return <main className={styles.page}>
    <p className={styles.eyebrow}>Your boundaries / evaluation environment</p>
    <h1 className={styles.title}>Stay on your terms.</h1>
    <p className={styles.intro}>Choose what you share, take a pause, or leave. Research is always separate from dating. Every profile in this evaluation is fictional.</p>
    <nav className={styles.nav} aria-label="Account links"><Link href="/profile">My profile</Link><Link href="/profile/arrangements">Private practical alternatives</Link><Link href="/membership">Membership & credits</Link><Link href="/safety#support">Safety & contact</Link><Link href="/legal/privacy#support">Privacy notice & contact</Link></nav>
    {status && <p role="status" className={styles.status}>{status}</p>}
    {!settings && !deleted && <button className={styles.button} disabled={busy} onClick={() => run(async () => { await refresh(); return "Settings loaded."; })}>Retry loading settings</button>}
    {deleted ? <p className={styles.status}>{deletionComplete ? "Application data cleanup and Auth erasure have been verified. Provider backups follow their retention schedules." : "Your account is hidden. Keep the request ID above for support. Cleanup or Auth erasure is still pending; this is not a completion receipt."}</p> : <fieldset disabled={busy || !settings} className={styles.grid}>
      <section className={styles.card}>
        <h2>Your pace</h2>
        <label><input type="checkbox" checked={notifications} onChange={e => setNotifications(e.target.checked)} />In-app notification preference</label>
        <label><input type="checkbox" checked={focus} onChange={e => setFocus(e.target.checked)} />Focus on existing connections</label>
        <label><input type="checkbox" checked={pause} onChange={e => setPause(e.target.checked)} />Pause discovery now</label>
        <p>Pause and focus both stop new discovery and the active membership delivery clock. Existing conversations remain available. Turning focus off does not resume the clock until you explicitly resume discovery.</p>
        <button onClick={() => run(async () => {
          await privateRequest("/api/v1/privacy/settings", "POST", { notificationsEnabled: notifications, focusMode: focus, pauseDiscovery: pause });
          setPause(false); return focus || pause ? "Preferences saved. Discovery and the membership delivery clock are paused." : "Preferences saved. Discovery was not automatically resumed.";
        })}>Save preferences</button>
        <button onClick={() => run(async () => {
          await privateRequest("/api/v1/privacy/settings", "POST", { notificationsEnabled: notifications, focusMode: false, pauseDiscovery: false });
          setFocus(false);
          await privateRequest("/api/v1/me/discovery", "PATCH", { state: "active" });
          return "Discovery resumed after the server eligibility check. The applicable membership delivery clock is running.";
        })}>Resume discovery</button>
      </section>
      <section className={styles.card}>
        <h2 id="research">Research is a separate choice</h2>
        <p>Optional aggregate research explores practical relationship preferences, such as willingness to relocate. No chat, photos, contact information or sensitive identity segments. No service penalty for saying no. The administrator demonstration uses a separate authored fictional cohort, not your answers.</p>
        <Link className="underline" href="/legal/research">Read the research notice</Link>
        <label><input type="checkbox" checked={research} onChange={e => setResearch(e.target.checked)} />I opt in to aggregate research, notice 2026-12-11</label>
        <button onClick={() => run(async () => {
          await privateRequest("/api/v1/research/consent", "POST", { active: research, version: "2026-12-11" });
          await refresh(); return research ? "Research opt-in saved." : "Research consent withdrawn. Future processing excludes your contribution.";
        })}>Save research choice</button>
        <details><summary>Consent history</summary><ul className={styles.list}>
          {settings?.research.history.map((item, i) => <li key={i}>{item.active ? "Opted in" : "Withdrawn"} · {item.version} · {new Date(item.created_at).toLocaleString()}</li>)}
          {!settings?.research.history.length && <li>No research consent recorded. The default is off.</li>}
        </ul></details>
      </section>
      <section className={styles.card}>
        <h2>Blocks & reports</h2>
        <p>Use the safety form to block or report a fictional member. Reporting alone does not block them. Moderation has no guaranteed response time.</p>
        <Link className={styles.button} href="/settings/safety">Open safety controls</Link>
        <ul className={styles.list}>{settings?.blocks.map(block => <li key={block.id}>Blocked member {block.blocked_id}
          <button onClick={() => run(async () => {
            await privateRequest("/api/v1/blocks", "DELETE", { targetId: block.blocked_id }); await refresh();
            return "Your block was removed. Closed connections are not reopened; their block, if any, still applies.";
          })}>Unblock</button></li>)}</ul>
        {!settings?.blocks.length && <p>No members blocked by you.</p>}
        <ul className={styles.list}>{settings?.reports.map(report => <li key={report.id}>Case {report.id} · {report.category.replaceAll("_", " ")} · {report.status}</li>)}</ul>
        {!settings?.reports.length && <p>No reports filed by you.</p>}
      </section>
      <section className={styles.card}>
        <h2>Your data</h2>
        <p>Download your account, profile, consent, assessment, inference, membership, credit, activity and privacy data as authenticated JSON. Only your authored messages are included, with known member names and contact identifiers redacted; partner messages and private answers are excluded.</p>
        <button onClick={() => run(async () => {
          const data = await privateRequest<{ status: string; unavailable: string[] }>("/api/v1/privacy/export", "POST");
          const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
          const link = document.createElement("a"); link.href = url; link.download = "common-ground-own-data.json";
          link.click(); URL.revokeObjectURL(url);
          await refresh();
          return data.status === "complete" ? "Own-data export downloaded. The file explains deliberate partner-data redactions." : `Partial export downloaded. Missing sections: ${data.unavailable.join(", ")}.`;
        })}>Download own-data export</button>
        <details><summary>Data request status</summary><ul className={styles.list}>
          {settings?.requests.map(item => <li key={item.id}>{item.kind} · {item.status} · {item.id}</li>)}
          {!settings?.requests.length && <li>No recorded data requests.</li>}
        </ul></details>
      </section>
      <section className={styles.card}>
        <h2>Tell us how it went</h2>
        <p>Optional self-reported feedback, not a verified relationship outcome. Saving feedback does not leave discovery. Inactivity is never counted as success.</p>
        {([
          ["found_connection", "Found a connection"], ["exploring", "Still exploring"], ["taking_break", "Taking a break"],
          ["dissatisfied", "Not satisfied"], ["prefer_not_to_say", "Prefer not to say"],
        ] as const).map(([category, label]) => <button key={category} onClick={() => run(async () => {
          await privateRequest("/api/v1/me/outcome", "POST", { category }); return "Your self-reported outcome was saved.";
        })}>{label}</button>)}
        <button onClick={() => run(async () => {
          await privateRequest("/api/v1/me/discovery", "PATCH", { state: "exited" });
          return "You have left discovery. The delivery clock is stopped; your account remains available.";
        })}>Leave discovery (keep account)</button>
      </section>
      <section className={`${styles.card} ${styles.danger}`}>
        <h2>Leave & request deletion</h2>
        <p>Re-enter your password. This hides your account, closes introductions, releases unconsumed reservations and stops delivery clocks before cleanup. Shared conversations and activities are erased with your connections. Safety case metadata is retained with identifying prose removed. Completion is shown only after storage, domain data, sessions and Auth erasure are verified; failed steps remain retryable. Provider backups cannot be erased instantly.</p>
        <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
        <label>Type DELETE MY ACCOUNT<input value={confirmation} autoComplete="off" onChange={e => setConfirmation(e.target.value)} /></label>
        <button disabled={!password || confirmation !== "DELETE MY ACCOUNT"} onClick={() => run(async () => {
          try {
            const result = await privateRequest<{ id: string; status: string; message: string }>("/api/v1/privacy/deletion", "POST", { password, confirmation });
            setDeleted(true); setDeletionComplete(result.status === "completed"); setSettings(null);
            return `Request ${result.id}. ${result.message}`;
          } finally { setPassword(""); setConfirmation(""); }
        })}>Hide account & request deletion</button>
      </section>
    </fieldset>}
    {!deleted && <button className={styles.button} disabled={busy} onClick={() => run(async () => {
      const db = createClient(); const { error } = await db.auth.signOut();
      if (error) throw new Error("Sign out failed. Try again.");
      setSettings(null); setPassword(""); setConfirmation("");
      try {
        navigator.serviceWorker?.controller?.postMessage({ type: "CLEAR_APP_CACHES" });
        if ("caches" in window) {
          const names = await window.caches.keys();
          await Promise.all(names.filter(name => name.startsWith("common-ground-public-"))
            .map(name => window.caches.delete(name)));
        }
      } finally {
        // A full same-origin document navigation destroys private router/JS state.
        window.location.assign(new URL("/login", window.location.origin).href);
      }
      return "Signed out.";
    })}>Sign out</button>}
  </main>;
}
