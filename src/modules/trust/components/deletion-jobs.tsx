"use client";
import { useState } from "react";
import { privateRequest } from "./request";
type Job = { id: string; status: string; attempts: number; lastError: string | null;
  createdAt: string; nextAttemptAt: string; missingScopes: string[]; uncertainUploads: number };
export function DeletionJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [message, setMessage] = useState("Load pending deletion requests. Administrator access is checked by the server.");
  const [busy, setBusy] = useState(false);
  const [checkedAt, setCheckedAt] = useState(0);
  const [requestId, setRequestId] = useState("");
  async function load() {
    setJobs(await privateRequest<Job[]>(`/api/v1/admin/privacy${requestId ? `?requestId=${encodeURIComponent(requestId)}` : ""}`));
    setCheckedAt(Date.now());
  }
  async function run(action: () => Promise<void>) {
    setBusy(true);
    try { await action(); } catch (e) { setMessage(e instanceof Error ? e.message : "Request failed."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-3xl space-y-5 p-6">
    <h1 className="font-serif text-3xl">Deletion operations</h1>
    <p>One retry is bounded to 500 stored objects. Check the safe retry time. Never force-clear a writing or uncertain upload: establish worker/provider quiescence first under the documented operator procedure.</p>
    <label className="block">Find a request ID (including completed receipts)<input className="block w-full rounded border p-2" value={requestId} onChange={e => setRequestId(e.target.value)} placeholder="Leave blank for pending jobs" /></label>
    <button className="underline" disabled={busy} onClick={() => run(async () => { await load(); setMessage("Status refreshed."); })}>Refresh pending jobs</button>
    <p>Retention batch: completed request receipts and application audit events older than 30 days; resolved safety cases older than 90 days without active restrictions. Pending deletion jobs are retained for investigation. Provider logs and backups require separate operator management.</p>
    <button className="rounded border p-3" disabled={busy} onClick={() => run(async () => {
      if (!window.confirm("Remove eligible expired records? Each scope is capped at 500 records. Pending deletion work and active restrictions are preserved.")) return;
      setMessage(JSON.stringify(await privateRequest("/api/v1/admin/privacy/retention", "POST"))); await load();
    })}>Run one retention batch</button>
    <p role="status">{message}</p>
    {jobs.map(job => <section key={job.id} className="space-y-3 rounded border p-4">
      <h2 className="break-all">{job.id}</h2>
      <p>{job.status} · attempts {job.attempts} · {job.lastError ?? "No error recorded"}</p>
      <p>Created {job.createdAt}. Retry after {job.nextAttemptAt}.</p>
      <p>Missing receipts: {job.missingScopes.join(", ") || "none"}. Unacknowledged uploads: {job.uncertainUploads}.</p>
      <button className="rounded border p-3" disabled={busy || job.status === "completed" || Date.parse(job.nextAttemptAt) > checkedAt} onClick={() => run(async () => {
        const result = await privateRequest<{ message: string }>("/api/v1/admin/privacy/retry", "POST", { requestId: job.id });
        setMessage(result.message); await load();
      })}>Retry one bounded attempt</button>
    </section>)}
  </main>;
}
