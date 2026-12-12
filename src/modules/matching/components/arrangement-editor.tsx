"use client";
import { useEffect, useState } from "react";
import { clientApi } from "@/src/core/client-api";
import {
  arrangementCities, householdPlans, financialPlans, emptyArrangements,
  arrangementsSchema, type ArrangementDeclarations, type OwnArrangements,
} from "../arrangements";

const labels: Record<string, string> = {
  equal_protected_careers: "Equal responsibility for chores and planning; protect both careers without a required career break",
  outsourced_protected_careers: "Outsource only if affordable; share remaining chores and planning equally; protect both careers",
  separate_discretionary_shared_bills: "Separate discretionary spending with an agreed shared-bills budget",
  joint_budget_personal_allowances: "Joint essentials and savings budget with independent personal spending allowances",
};
export function ArrangementEditor() {
  const [saved, setSaved] = useState<OwnArrangements | null>(null);
  const [draft, setDraft] = useState<ArrangementDeclarations>(emptyArrangements);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    clientApi<OwnArrangements>("/me/arrangements").then(value => {
      if (active) { setSaved(value); setDraft(value.declarations); }
    }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load."); });
    return () => { active = false; };
  }, []);
  async function save() {
    if (!saved) return;
    const parsed = arrangementsSchema.safeParse(draft);
    if (!parsed.success) { setError("Choose valid destinations and ordered moving dates (up to three)."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const value = await clientApi<OwnArrangements>("/me/arrangements", "PUT", {
        declarations: parsed.data, version: saved.profileVersion,
      });
      setSaved(value); setDraft(value.declarations); setMessage("Your private alternatives were saved.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Reload before retrying."); }
    finally { setBusy(false); }
  }
  if (!saved) return <p role={error ? "alert" : "status"}>{error || "Loading your private alternatives…"}</p>;
  return <section className="space-y-6">
    <p>No option is selected by default. “Not declared” means unknown; “No alternatives”
      means you have explicitly selected none. These choices never change your assessment answers
      or authorize disclosure to another member.</p>
    {(["household", "finances"] as const).map(topic => <fieldset key={topic} disabled={busy} className="border rounded-xl p-4 space-y-3">
      <legend>{topic === "household" ? "Household division alongside career constraints" : "Financial plans across different spending preferences"}</legend>
      {(topic === "household" ? householdPlans : financialPlans).map(plan => <label key={plan} className="flex gap-3">
        <input type="checkbox" checked={draft[topic]?.some(value => value === plan) ?? false} onChange={event => {
          const current = draft[topic] ?? [];
          setDraft({ ...draft, [topic]: event.target.checked ? [...current, plan] : current.filter(p => p !== plan) });
          setMessage("");
        }} />
        {labels[plan]}
      </label>)}
      <p>{draft[topic] === null ? "Not declared" : draft[topic]?.length ? "Only checked alternatives permitted" : "No alternatives permitted"}</p>
      <button type="button" className="underline mr-4" onClick={() => setDraft({ ...draft, [topic]: null })}>Not declared</button>
      <button type="button" className="underline" onClick={() => setDraft({ ...draft, [topic]: [] })}>No alternatives</button>
    </fieldset>)}
    <fieldset disabled={busy} className="border rounded-xl p-4 space-y-3">
      <legend>Feasible relocation destinations</legend>
      <p>Choose only a destination and moving window you genuinely permit. Both people must
        independently select the same city and overlapping dates. Current city search boundaries
        and hard boundaries still apply. This is not a promise to move.</p>
      {draft.relocation === null && <p>Not declared</p>}
      {draft.relocation?.length === 0 && <p>No relocation alternatives permitted</p>}
      {draft.relocation?.map((option, index) => <div key={index} className="space-y-2 border rounded p-3">
        <label className="block">Destination
          <select className="block border p-2" value={option.cityId} onChange={e => setDraft({
            ...draft, relocation: draft.relocation!.map((v, i) => i === index ? { ...v, cityId: e.target.value as typeof v.cityId } : v),
          })}>{arrangementCities.map(city => <option key={city} value={city}>{city}</option>)}</select>
        </label>
        {(["earliest", "latest"] as const).map(bound => <label key={bound} className="block">
          {bound === "earliest" ? "Earliest moving date" : "Latest moving date"}
          <input className="block border p-2" type="date" value={option[bound]} onChange={e => setDraft({
            ...draft, relocation: draft.relocation!.map((v, i) => i === index ? { ...v, [bound]: e.target.value } : v),
          })} />
        </label>)}
        <button type="button" className="underline" onClick={() => setDraft({
          ...draft, relocation: draft.relocation!.filter((_, i) => i !== index),
        })}>Remove this destination</button>
      </div>)}
      <button type="button" className="underline mr-4" disabled={(draft.relocation?.length ?? 0) >= 3} onClick={() => setDraft({
        ...draft, relocation: [...draft.relocation ?? [], {
          cityId: arrangementCities.find(c => !draft.relocation?.some(v => v.cityId === c))!,
          earliest: "", latest: "",
        }],
      })}>Add a destination (up to three)</button>
      <button type="button" className="underline mr-4" onClick={() => setDraft({ ...draft, relocation: null })}>Not declared</button>
      <button type="button" className="underline" onClick={() => setDraft({ ...draft, relocation: [] })}>No alternatives</button>
    </fieldset>
    {error && <p role="alert">{error} If this profile changed elsewhere, reload this page before saving.</p>}
    {message && <p role="status">{message}</p>}
    <button type="button" className="border rounded-xl px-5 py-3 min-h-11" disabled={busy} onClick={() => void save()}>
      {busy ? "Saving…" : "Save my private declarations"}
    </button>
  </section>;
}
