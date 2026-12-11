"use client";

import { useState } from "react";
import type { Question, TypedAnswer } from "../types";

const field = "mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-3";
const button = "min-h-11 rounded-xl border border-border px-4 py-3 hover:bg-accent disabled:opacity-50";

/** Structured controls shared by assessment and corrections; no free-text scoring. */
export function TypedAnswerControl({ question, busy, onSave, initial, saveLabel = "Save this answer" }: {
  question: Question; busy: boolean; onSave: (answer: TypedAnswer) => void; initial?: TypedAnswer; saveLabel?: string;
}) {
  const [selected, setSelected] = useState<string[]>(initial && "optionIds" in initial ? initial.optionIds : []);
  const [min, setMin] = useState(initial?.type === "range" ? String(initial.value.min) : "");
  const [max, setMax] = useState(initial?.type === "range" ? String(initial.value.max) : "");
  const [earliest, setEarliest] = useState(initial?.type === "timeline" ? initial.value.earliest ?? "" : "");
  const [latest, setLatest] = useState(initial?.type === "timeline" ? initial.value.latest ?? "" : "");
  const [months, setMonths] = useState(initial?.type === "timeline" && initial.value.durationMonths !== undefined ? String(initial.value.durationMonths) : "");
  const [spectrum, setSpectrum] = useState<number | null>(initial?.type === "spectrum" ? initial.value : null);
  const [ruleId, setRuleId] = useState(initial?.type === "conditional" ? initial.value.ruleId : "");
  const [reviewMonths, setReviewMonths] = useState("");
  const [error, setError] = useState("");
  const durationOnly = question.id === "geo.distance.max_duration";
  const window = () => ({ ...(earliest ? { earliest } : {}), ...(latest ? { latest } : {}), ...(months !== "" ? { durationMonths: Number(months) } : {}) });
  return <form className="mt-6 space-y-4" onSubmit={event => {
    event.preventDefault(); setError("");
    let answer: TypedAnswer;
    if (question.format === "set" || question.format === "ranking") {
      if (selected.length < (question.input?.minItems ?? 1)) { setError("Choose the requested number of options, or skip to leave this unknown."); return; }
      answer = { type: question.format, optionIds: selected };
    } else if (question.format === "range") {
      if (!min || !max || Number(min) > Number(max)) { setError("Enter both limits, with the lower limit first."); return; }
      answer = { type: "range", value: { min: Number(min), max: Number(max) } };
    } else if (question.format === "timeline") {
      if ((!earliest && !latest && months === "") || (earliest && latest && earliest > latest)) { setError("Give a valid window or duration, or skip to leave timing unknown."); return; }
      answer = { type: "timeline", value: window() };
    } else if (question.format === "spectrum") {
      if (spectrum === null) { setError("Choose a step, or skip to leave this unknown."); return; }
      answer = { type: "spectrum", value: spectrum };
    } else {
      if (!ruleId) { setError("Choose an agreement."); return; }
      answer = { type: "conditional", value: { ruleId, args: ruleId === "firm_reunion_date" ? { date: earliest }
        : ruleId === "target_reunion_window" ? window() : ruleId === "regular_review" ? { everyMonths: Number(reviewMonths) } : {} } };
    }
    onSave(answer);
  }}>
    {(question.format === "set" || question.format === "ranking") && <fieldset disabled={busy}>
      <legend>{question.format === "set" ? "Choose all that apply" : "Tap choices in priority order, then use up/down to adjust"}</legend>
      {question.options.map(option => <label key={option.id} className="mt-2 flex min-h-11 items-center gap-3 rounded-lg border border-border p-3">
        <input type="checkbox" checked={selected.includes(option.id)} onChange={event => setSelected(current => event.target.checked ? [...current, option.id] : current.filter(id => id !== option.id))} />
        {option.label}
      </label>)}
      {question.format === "ranking" && <ol className="mt-4 space-y-3" aria-label="Current priority order">{selected.map((id, index) => <li key={id} className="flex flex-wrap items-center gap-3">
        <span>{index + 1}. {question.options.find(option => option.id === id)?.label}</span>
        {([-1, 1] as const).map(direction => <button className={button} key={direction} type="button" aria-label={`Move ${question.options.find(option => option.id === id)?.label} ${direction === -1 ? "up" : "down"}`}
          disabled={busy || index + direction < 0 || index + direction >= selected.length}
          onClick={() => setSelected(current => { const next = [...current]; [next[index], next[index + direction]] = [next[index + direction], next[index]]; return next; })}>{direction === -1 ? "Up" : "Down"}</button>)}
      </li>)}</ol>}
    </fieldset>}
    {question.format === "range" && <fieldset disabled={busy}><legend>Range · {question.input?.unit}</legend>
      <label className="block">Minimum<input className={field} type="number" required min={question.input?.min} max={question.input?.max} step={question.input?.step} value={min} onChange={event => setMin(event.target.value)} /></label>
      <label className="block">Maximum<input className={field} type="number" required min={question.input?.min} max={question.input?.max} step={question.input?.step} value={max} onChange={event => setMax(event.target.value)} /></label>
    </fieldset>}
    {(question.format === "timeline" || question.format === "conditional") && <fieldset disabled={busy}>
      {question.format === "conditional" && <label className="block">Agreement<select className={field} value={ruleId} required onChange={event => setRuleId(event.target.value)}>
        <option value="">Choose an agreement</option>{question.input?.ruleIds?.map(id => <option key={id} value={id}>{id.replaceAll("_", " ")}</option>)}
      </select></label>}
      {((question.format === "timeline" && !durationOnly) || ["firm_reunion_date", "target_reunion_window"].includes(ruleId)) && <>
        <label className="block">{ruleId === "firm_reunion_date" ? "Agreed date" : "Earliest date (optional)"}<input className={field} type="date" required={ruleId === "firm_reunion_date"} value={earliest} onChange={event => setEarliest(event.target.value)} /></label>
        {ruleId !== "firm_reunion_date" && <label className="block">Latest date (optional)<input className={field} type="date" value={latest} onChange={event => setLatest(event.target.value)} /></label>}
      </>}
      {durationOnly && <label className="block">Maximum duration in months<input className={field} type="number" required min={0} max={1200} step={1} value={months} onChange={event => setMonths(event.target.value)} /></label>}
      {ruleId === "regular_review" && <label className="block">Review every (months)<input className={field} type="number" required min={1} max={24} step={1} value={reviewMonths} onChange={event => setReviewMonths(event.target.value)} /></label>}
    </fieldset>}
    {question.format === "spectrum" && <fieldset disabled={busy}><legend>Choose one step</legend>
      {["Not at all", "A little", "Moderately", "Very", "Completely"].map((label, index) => <label className="mt-2 flex min-h-11 items-center gap-3 rounded-lg border border-border p-3" key={label}>
        <input type="radio" name={`spectrum-${question.id}`} value={index / 4} checked={spectrum === index / 4} onChange={() => setSpectrum(index / 4)} />{label}
      </label>)}
    </fieldset>}
    {error && <p role="alert">{error}</p>}
    <button className={button} type="submit" disabled={busy}>{saveLabel}</button>
  </form>;
}
