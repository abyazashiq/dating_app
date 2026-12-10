"use client";
import { useState } from "react";
import { privateRequest } from "./request";
import styles from "./panel.module.css";
type Case = { id: string; category: string; notes: string; evidence: string; status: string; severity: string; version: number; created_at: string };
export function ModerationQueue({ initialCases }: { initialCases: Case[] }) {
  const [cases, setCases] = useState(initialCases);
  const [selected, setSelected] = useState(initialCases[0]?.id ?? "");
  const [action, setAction] = useState("review");
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const current = cases.find(item => item.id === selected);
  async function save() {
    if (!current) return;
    setBusy(true); setStatus("Saving audited action…");
    try {
      await privateRequest("/api/v1/admin/reports", "POST", { reportId: current.id, action, reason, version: current.version });
      setCases(await privateRequest<Case[]>("/api/v1/admin/reports"));
      setReason(""); setStatus("Action recorded with moderator, reason and timestamp. Restrictions and suspensions are persisted; cross-domain access must honor the trust gates.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Action failed. Reload the case."); }
    finally { setBusy(false); }
  }
  return <div className={styles.grid}>
    <section className={styles.card}><h2>Reported cases</h2><p>Latest 100 cases, urgent first. Only submitted evidence is shown. There is no private profile or questionnaire browser.</p>
      {!cases.length && <p>No reports in this cohort.</p>}
      <ul className={styles.list}>{cases.map(item => <li key={item.id}>
        <button aria-pressed={selected === item.id} onClick={() => setSelected(item.id)}>{item.severity} · {item.category.replaceAll("_", " ")} · {item.status}</button>
        <p>Case {item.id} · {new Date(item.created_at).toLocaleString()}</p>
      </li>)}</ul>
    </section>
    <section className={styles.card}><h2>Case review</h2>
      {current ? <>
        <p>Case {current.id} · version {current.version}</p>
        <h3>Reporter notes</h3><p className="whitespace-pre-wrap break-words">{current.notes || "No notes supplied."}</p>
        <h3>Selected evidence</h3><p className="whitespace-pre-wrap break-words">{current.evidence || "No selected evidence supplied."}</p>
        <fieldset disabled={busy}>
          <label>Action<select value={action} onChange={e => setAction(e.target.value)}>
            {["review", "warn", "restrict", "suspend", "restore", "dismiss"].map(value => <option key={value}>{value}</option>)}
          </select></label>
          <p>Restrict denies pair access. Suspend denies account access. Restore returns the member to paused, not automatically paid/active. Warn records a warning; notification delivery awaits the outbox consumer.</p>
          <label>Reason (10–1,000 characters)<textarea minLength={10} maxLength={1000} value={reason} onChange={e => setReason(e.target.value)} /></label>
          <button disabled={reason.trim().length < 10} onClick={save}>Record audited action</button>
        </fieldset>
      </> : <p>Select a report when one is available.</p>}
      {status && <p role="status" className={styles.status}>{status}</p>}
    </section>
  </div>;
}
