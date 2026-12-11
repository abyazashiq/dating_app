"use client";
import { useState } from "react";
import { privateRequest } from "./request";
import styles from "./panel.module.css";
type Case = { id: string; category: string; notes: string; evidence: string; status: string; severity: string; version: number; created_at: string;
  connections: Array<{ id: string; state: string; reporterCredit: string | null }> };
export function ModerationQueue({ initialCases }: { initialCases: Case[] }) {
  const [cases, setCases] = useState(initialCases);
  const [selected, setSelected] = useState(initialCases[0]?.id ?? "");
  const [action, setAction] = useState("review");
  const [reason, setReason] = useState("");
  const [connectionId, setConnectionId] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const current = cases.find(item => item.id === selected);
  async function save() {
    if (!current) return;
    setBusy(true); setStatus("Saving audited action…");
    try {
      await privateRequest("/api/v1/admin/reports", "POST", { reportId: current.id, action, reason, version: current.version,
        ...(action === "restore_credit" ? { connectionId } : {}) });
      setCases(await privateRequest<Case[]>("/api/v1/admin/reports"));
      setReason(""); setStatus("Audited action recorded. Restrictions and suspensions close activities and release unconsumed reservations immediately. Any adjudicated consumed-credit restoration is separately recorded.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Action failed. Reload the case."); }
    finally { setBusy(false); }
  }
  return <div className={styles.grid}>
    <section className={styles.card}><h2>Reported cases</h2><p>Latest 100 cases, urgent first. Only submitted evidence is shown. There is no private profile or questionnaire browser.</p>
      {!cases.length && <p>No reports in this cohort.</p>}
      <ul className={styles.list}>{cases.map(item => <li key={item.id}>
        <button aria-pressed={selected === item.id} onClick={() => { setSelected(item.id); setConnectionId(""); setReason(""); }}>{item.severity} · {item.category.replaceAll("_", " ")} · {item.status}</button>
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
            {["review", "warn", "restrict", "suspend", "restore", "dismiss", "restore_credit"].map(value => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
          </select></label>
          {action === "restore_credit" && <label>Reported connection<select value={connectionId} onChange={e => setConnectionId(e.target.value)}>
            <option value="">Choose a consumed introduction credit</option>
            {current.connections.filter(c => c.reporterCredit === "consumed").map(c => <option value={c.id} key={c.id}>{c.id} · {c.state}</option>)}
          </select></label>}
          <p>Restrict and suspend close pair activities, release unconsumed reservations and stop delivery clocks. Restore returns the member to paused without reopening connections. Credit restoration grants only the reporter’s adjudicated consumed credit; it never silently restores both members’ credits. Warnings honor notification preferences.</p>
          <label>Reason (10–1,000 characters)<textarea minLength={10} maxLength={1000} value={reason} onChange={e => setReason(e.target.value)} /></label>
          <button disabled={reason.trim().length < 10 || (action === "restore_credit" && !connectionId)} onClick={save}>Record audited action</button>
        </fieldset>
      </> : <p>Select a report when one is available.</p>}
      {status && <p role="status" className={styles.status}>{status}</p>}
    </section>
  </div>;
}
