"use client";
import { useState } from "react";
import { privateRequest } from "./request";
import styles from "./panel.module.css";

export function SafetyControls({ initialTarget = "" }: { initialTarget?: string }) {
  const [targetId, setTarget] = useState(initialTarget);
  const [category, setCategory] = useState("harassment");
  const [notes, setNotes] = useState("");
  const [evidence, setEvidence] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function act(block: boolean) {
    setBusy(true); setStatus("Saving…");
    try {
      const result = await privateRequest<{ id: string }>(block ? "/api/v1/blocks" : "/api/v1/reports", "POST",
        block ? { targetId } : { targetId, category, notes, evidence, evidenceNoticeAccepted: accepted });
      setStatus(block ? "Block saved. Pair connections and activities are closed, and unconsumed reservations were released in the same transaction." : `Report received. Your private case ID is ${result.id}. This did not block the member.`);
    } catch (error) { setStatus(error instanceof Error ? error.message : "This action could not be saved."); }
    finally { setBusy(false); }
  }
  return <section className={styles.card}>
    <h2>Block or report a member</h2>
    <p>Use a member ID from a recommendation or connection you have actually received. Unknown same-cohort IDs are not accepted. Do not include addresses, passwords, private questionnaire answers or unnecessary third-party information.</p>
    <fieldset disabled={busy}>
      <label>Member ID<input required value={targetId} onChange={e => setTarget(e.target.value)} /></label>
      <button disabled={!targetId} onClick={() => act(true)}>Block member</button>
      <p>A block is bidirectional for access. Removing your block does not reopen a connection.</p>
      <label>Report category<select value={category} onChange={e => setCategory(e.target.value)}>
        {["harassment", "scam", "impersonation", "unsafe_behavior", "underage_concern", "inappropriate_content", "other"].map(value => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
      </select></label>
      <label>What happened? (optional, 1,000 characters)<textarea maxLength={1000} value={notes} onChange={e => setNotes(e.target.value)} /></label>
      <label>Selected evidence (optional, 1,000 characters)<textarea maxLength={1000} value={evidence} onChange={e => setEvidence(e.target.value)} /></label>
      <label><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} />I understand that these notes and selected evidence will be visible to authorized moderators for this case.</label>
      <button disabled={!targetId || !accepted} onClick={() => act(false)}>Send report without blocking</button>
    </fieldset>
    {status && <p role="status" className={styles.status}>{status}</p>}
  </section>;
}
