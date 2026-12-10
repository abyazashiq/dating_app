"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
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
    <nav className={styles.nav} aria-label="Account links"><Link href="/profile">My profile</Link><Link href="/membership">Membership & credits</Link><Link href="/safety">Safety & contact</Link><Link href="/legal/privacy">Privacy notice</Link></nav>
    {status && <p role="status" className={styles.status}>{status}</p>}
    {!settings && <button className={styles.button} disabled={busy} onClick={() => run(async () => { await refresh(); return "Settings loaded."; })}>Retry loading settings</button>}
    {deleted ? <p className={styles.status}>Your account is hidden. Keep the request ID above for support. Deletion is pending; this is not an erasure completion receipt.</p> : <fieldset disabled={busy || !settings} className={styles.grid}>
      <section className={styles.card}>
        <h2>Your pace</h2>
        <label><input type="checkbox" checked={notifications} onChange={e => setNotifications(e.target.checked)} />In-app notification preference</label>
        <label><input type="checkbox" checked={focus} onChange={e => setFocus(e.target.checked)} />Focus on existing connections</label>
        <label><input type="checkbox" checked={pause} onChange={e => setPause(e.target.checked)} />Pause discovery now</label>
        <p>Preferences are saved here. Discovery and notification delivery must honor them through module integration. Pausing does not erase conversations or claim a successful outcome. Resume through an eligibility check, not automatic paid activation.</p>
        <button onClick={() => run(async () => {
          await privateRequest("/api/v1/privacy/settings", "POST", { notificationsEnabled: notifications, focusMode: focus, pauseDiscovery: pause });
          setPause(false); return "Preferences saved. Any selected pause is now recorded.";
        })}>Save preferences</button>
      </section>
      <section className={styles.card}>
        <h2>Research is a separate choice</h2>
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
        <p>Download the currently integrated own-data sections as authenticated JSON. Partner identifiers, messages and private answers are excluded. This export is clearly marked partial until all domain adapters are connected.</p>
        <button onClick={() => run(async () => {
          const data = await privateRequest("/api/v1/privacy/export", "POST");
          const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
          const link = document.createElement("a"); link.href = url; link.download = "common-ground-own-data-partial.json";
          link.click(); URL.revokeObjectURL(url);
          return "Partial own-data export downloaded. The file lists missing sections and redactions.";
        })}>Download partial export</button>
        <details><summary>Data request status</summary><ul className={styles.list}>
          {settings?.requests.map(item => <li key={item.id}>{item.kind} · {item.status} · {item.id}</li>)}
          {!settings?.requests.length && <li>No recorded data requests.</li>}
        </ul></details>
      </section>
      <section className={styles.card}>
        <h2>Tell us how it went</h2>
        <p>Optional self-reported feedback, not a verified relationship outcome. Inactivity is never counted as success.</p>
        {(["positive", "dissatisfied", "unknown"] as const).map(outcome => <button key={outcome} onClick={() => run(async () => {
          await privateRequest("/api/v1/research/outcome", "POST", { outcome }); return "Your self-reported feedback was saved.";
        })}>{outcome === "positive" ? "A positive experience" : outcome === "dissatisfied" ? "Not satisfied" : "Prefer not to say"}</button>)}
      </section>
      <section className={`${styles.card} ${styles.danger}`}>
        <h2>Leave & request deletion</h2>
        <p>Re-enter your password. This immediately hides your account and denies application access. Cleanup and Auth deletion remain pending until verified. Shared safety evidence may need limited retention; provider backups cannot be erased instantly.</p>
        <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
        <label>Type DELETE MY ACCOUNT<input value={confirmation} autoComplete="off" onChange={e => setConfirmation(e.target.value)} /></label>
        <button disabled={!password || confirmation !== "DELETE MY ACCOUNT"} onClick={() => run(async () => {
          try {
            const result = await privateRequest<{ id: string; message: string }>("/api/v1/privacy/deletion", "POST", { password, confirmation });
            setDeleted(true); return `Request ${result.id}. ${result.message}`;
          } finally { setPassword(""); setConfirmation(""); }
        })}>Hide account & request deletion</button>
      </section>
    </fieldset>}
    {!deleted && <button className={styles.button} disabled={busy} onClick={() => run(async () => {
      const db = createClient(); const { error } = await db.auth.signOut();
      if (error) throw new Error("Sign out failed. Try again.");
      setSettings(null); setPassword(""); setConfirmation("");
      router.replace("/login"); router.refresh(); return "Signed out.";
    })}>Sign out</button>}
  </main>;
}
