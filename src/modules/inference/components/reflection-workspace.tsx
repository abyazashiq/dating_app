"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { answerValue, featureById, formatFeatureValue, getQuestion, initialAssessment, questionById } from "@/src/modules/assessment";
import type { Attribute, AssessmentSnapshot, FeatureState } from "@/src/modules/assessment";
import { TypedAnswerControl } from "@/src/modules/assessment/ui";
import type { ReflectionCard } from "@/src/modules/inference";
import { staleTimelineReviews } from "@/src/modules/inference";

type Story = AssessmentSnapshot & {
  states: FeatureState[]; reflections: ReflectionCard[];
  reviewDate?: string;
  refinementUnlocked: boolean;
  readiness: { ready: boolean; missingEssentials: string[]; coverage: { domain: string; label: string; status: string; known: number; applicable: number }[] };
};
const button = "min-h-11 rounded-xl border border-border px-4 py-3 hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50";

export function ReflectionWorkspace() {
  const [story, setStory] = useState<Story | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editAttribute, setEditAttribute] = useState<Attribute>("value");
  const [pending, setPending] = useState<Record<string, unknown> | null>(null);
  const today = story?.reviewDate;
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/assessment", { cache: "no-store" });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error.message);
      setStory(result.data); setPending(null); setError("");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Cannot load your reflection. Check your connection and retry."); }
  }, []);
  useEffect(() => {
    let active = true;
    void fetch("/api/v1/assessment", { cache: "no-store" }).then(response => response.json()).then(result => {
      if (!result.ok) throw new Error(result.error.message);
      if (active) setStory(result.data);
    }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : "Your reflection could not be loaded. Check your connection."); });
    return () => { active = false; };
  }, []);
  async function save(input: Record<string, unknown>) {
    if (!story || busy) return;
    setBusy(true); setError(""); setSaved(false);
    const command = pending ?? { ...input, type: "correction", expectedRevision: story.revision, idempotencyKey: crypto.randomUUID() };
    setPending(command);
    try {
      const response = await fetch("/api/v1/features", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(command), cache: "no-store" });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error.message);
      setStory(result.data); setPending(null); setEditId(null); setSaved(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Your change is not confirmed saved. Retry the same change or reload."); }
    finally { setBusy(false); }
  }
  const initial = story ? initialAssessment(story) : null;
  if (initial && !initial.complete) return <main className="mx-auto max-w-3xl space-y-5 px-5 py-10">
    <p className="text-sm uppercase tracking-widest text-muted-foreground">Initial assessment</p>
    <h1 className="font-serif text-3xl">Your recap comes next</h1>
    <p>{initial.answered} of 40 answers saved. Answer five questions in each area to finish your starting matching profile. You can leave and resume anytime.</p>
    <ul className="grid gap-3 sm:grid-cols-2">{initial.areas.map(area => <li key={area.id} className="flex justify-between gap-3 rounded-xl border p-4"><span>{area.label}</span><span>{area.completed}/5</span></li>)}</ul>
    <Link href="/assessment" prefetch={false} className={`${button} inline-block bg-primary text-primary-foreground`}>Continue assessment · {initial.remaining} answers left</Link>
  </main>;
  return <main className="mx-auto max-w-4xl px-5 py-10">
    <p className="text-sm uppercase tracking-widest text-muted-foreground">Your recap</p>
    <h1 className="mt-3 font-serif text-4xl">Your starting matching profile</h1>
    <p className="mt-4 max-w-2xl text-muted-foreground">Review your choices below. Confirm what fits, correct what does not, or remove a statement.</p>
    <nav className="my-6 flex flex-wrap gap-5" aria-label="Reflection navigation">
      <Link className="underline" prefetch={false} href="/assessment">Assessment &amp; optional refinement</Link>
      <Link className="underline" prefetch={false} href="/profile/preview">Review your public profile preview</Link>
    </nav>
    {error && <section role="alert" className="mb-6 rounded-xl border border-destructive p-5"><p>{error}</p>
      <div className="mt-3 flex gap-3">{pending && <button className={button} disabled={busy} onClick={() => void save(pending)}>Retry same change</button>}
        <button className={button} disabled={busy} onClick={() => void load()}>Reload saved reflection</button></div></section>}
    <p aria-live="polite" role="status">{busy ? "Saving your correction…" : saved ? "Saved." : !story && !error ? "Loading your recap…" : ""}</p>
    {story && <>
      <section className="my-6 rounded-2xl border border-border bg-card p-6">
        <h2 className="font-serif text-xl">{story.readiness.ready ? "Ready to check for matches" : "Review your matching essentials"}</h2>
        <p className="mt-3 text-sm">{story.refinementUnlocked ? "You can view matches now or add optional answers to refine future recommendations." : "Once your essentials are reviewed, check availability and activate membership to view matches. Membership also unlocks optional further questions."}</p>
        {story.readiness.missingEssentials.length > 0 && <div className="mt-3 text-sm"><p>Confirm or correct these essentials first. Unsettled plans remain a topic to clarify, not an assumed yes.</p>
          <ul className="mt-2 space-y-2">{story.readiness.missingEssentials.map(id => <li key={id}><Link className="underline" prefetch={false} href={story.states.some(state => state.featureId === id && state.value !== null) ? `#${id}` : story.states.some(state => state.featureId === id && state.context.suppressed) ? "#removed-topics" : "/assessment"}>{featureById.get(id)?.description}</Link></li>)}</ul>
        </div>}
        <div className="mt-4 flex flex-wrap gap-3">
          {story.readiness.ready && <Link className={`${button} bg-primary text-primary-foreground`} href={story.refinementUnlocked ? "/discover" : "/availability"} prefetch={false}>{story.refinementUnlocked ? "View matches" : "Check availability & activate membership"}</Link>}
          {story.refinementUnlocked && <Link className={button} href="/assessment" prefetch={false}>Choose optional questions</Link>}
        </div>
      </section>
      {story.reflections.length === 0 && <p className="rounded-xl border border-border p-6">No recap statements yet. Review any removed topics below.</p>}
      <div className="space-y-5">{[...story.reflections].sort((a, b) => Number(featureById.get(b.featureRefs[0])?.essential) - Number(featureById.get(a.featureRefs[0])?.essential)).map(card => {
        const state = story.states.find(item => item.featureId === card.featureRefs[0])!;
        return <article id={state.featureId} key={card.id} className="scroll-mt-6 rounded-2xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">{card.confirmationState === "confirmed" ? "Confirmed by you" : "For your review"}</p>
          <h2 className="mt-3 font-serif text-xl">{card.explanation}</h2>
          <p className="mt-3">{card.sentence}</p>{card.conflict && <p className="mt-3 text-sm text-muted-foreground">{card.uncertainty}</p>}
          {today && staleTimelineReviews([state], today).length > 0 && <section className="mt-4 rounded-xl border border-border p-4" aria-label="Timeline review">
            <h3 className="font-medium">Is this plan still current?</h3>
            <p className="mt-2 text-sm">This date window has ended, or your chosen review date has arrived. Your confirmed answer has not been changed. Edit the dates below, explicitly reconfirm the original answer, or remove it. Reconfirming does not extend the saved dates.</p>
            <button className={`${button} mt-3`} disabled={busy || !!pending} onClick={() => { setEditAttribute("value"); setEditId(state.featureId); }}>Review or update this timeline</button>
          </section>}
          <details className="mt-4"><summary className="min-h-11 cursor-pointer py-2 text-sm underline">Why this appears</summary>
            <ul className="space-y-2 text-sm">{card.evidenceRefs.map(id => {
              const response = story.responses.find(item => id.startsWith(`${item.id}:`));
              const question = response && getQuestion(response.questionId, response.questionVersion);
              return <li key={id}>{question?.prompt} — {question && response ? formatFeatureValue(answerValue(question, response)) : "A structured correction"}</li>;
            })}</ul>
            {!card.evidenceRefs.length && <p className="text-sm">This comes from your explicit correction or confirmation.</p>}
          </details>
          <div className="mt-3 flex flex-wrap gap-3">
            {state.value !== null && <button className={button} disabled={busy || !!pending} onClick={() => void save({ featureId: state.featureId, attribute: "value", action: "confirm", value: state.value, definitionVersion: state.valueDefinitionVersion ?? 2, visibility: state.visibility, nonNegotiable: state.nonNegotiable, note: typeof state.context.note === "string" ? state.context.note : "" })}>Yes, this fits</button>}
            <button className={button} disabled={busy || !!pending} onClick={() => { setEditAttribute("value"); setEditId(editId === state.featureId ? null : state.featureId); }}>Correct my position</button>
            <button className={button} disabled={busy || !!pending} onClick={() => void save({ featureId: state.featureId, attribute: "value", action: "remove", value: null })}>Remove statement</button>
            {state.visibility === "shareable" && state.value !== null && <button className={button} disabled={busy || !!pending} onClick={() => void save({ featureId: state.featureId, attribute: "value", action: "confirm", value: state.value, definitionVersion: state.valueDefinitionVersion ?? 2, visibility: "private", nonNegotiable: state.nonNegotiable, note: typeof state.context.note === "string" ? state.context.note : "" })}>Reset this position to private</button>}
          </div>
          <div className="mt-3 flex flex-wrap gap-3" aria-label="Independent preference controls">
            {(["importance", "acceptablePartner", "flexibility"] as const).map(attribute => <button key={attribute} className={`${button} text-sm`} disabled={busy || !!pending}
              onClick={() => { setEditAttribute(attribute); setEditId(state.featureId); }}>{attribute === "importance" ? "How important?" : attribute === "acceptablePartner" ? "What would I accept?" : "Would I change my own position?"}</button>)}
          </div>
          {editId === state.featureId && <FeatureEditor key={`${state.featureId}:${editAttribute}`} initialAttribute={editAttribute} state={state} busy={busy || !!pending} onSave={input => void save(input)} />}
        </article>;
      })}</div>
      {story.states.some(state => state.context.suppressed) && <details id="removed-topics" open={story.states.some(state => state.context.suppressed && featureById.get(state.featureId)?.essential)} className="mt-6 rounded-xl border border-border p-5">
        <summary className="cursor-pointer">Removed topics · restore only if you choose</summary>
        {story.states.filter(state => state.context.suppressed).map(state => <section key={state.featureId} className="mt-5">
          <h2>{featureById.get(state.featureId)?.description}</h2>
          <FeatureEditor state={state} busy={busy || !!pending} onSave={input => void save(input)} />
        </section>)}
      </details>}
      <p className="mt-8 text-sm text-muted-foreground">Removed statements stay suppressed until you explicitly add a position again. Marking a position shareable permits future use of that position; it does not publish this private reflection or its evidence.</p>
    </>}
  </main>;
}
function FeatureEditor({ state, busy, onSave, initialAttribute = "value" }: { state: FeatureState; busy: boolean; initialAttribute?: Attribute; onSave: (input: Record<string, unknown>) => void }) {
  const feature = featureById.get(state.featureId)!;
  const canBeBoundary = ["scored", "gating"].includes(feature.role);
  const [attribute, setAttribute] = useState<Attribute>(initialAttribute);
  const [value, setValue] = useState(String(state.value ?? feature.options[0]));
  const [amount, setAmount] = useState(typeof state[initialAttribute] === "number" ? Number(state[initialAttribute]) : 0.5);
  const [accepted, setAccepted] = useState<string[]>(state.acceptablePartner?.type === "set" ? state.acceptablePartner.values : []);
  const [visibility, setVisibility] = useState(state.visibility);
  const [nonNegotiable, setNonNegotiable] = useState(state.nonNegotiable);
  const [note, setNote] = useState(typeof state.context.note === "string" ? state.context.note : "");
  const [acceptanceType, setAcceptanceType] = useState(state.acceptablePartner?.type ?? "");
  const [rangeMin, setRangeMin] = useState(state.acceptablePartner?.type === "range" ? String(state.acceptablePartner.min) : "");
  const [rangeMax, setRangeMax] = useState(state.acceptablePartner?.type === "range" ? String(state.acceptablePartner.max) : "");
  const [acceptEarliest, setAcceptEarliest] = useState("");
  const [acceptLatest, setAcceptLatest] = useState("");
  const question = questionById.get(feature.id)!;
  const typed = !["choice", "scenario", "tradeoff"].includes(question.format);
  const save = (value: unknown) => onSave({ featureId: state.featureId, attribute, action: "correct", value, definitionVersion: feature.version, visibility, nonNegotiable: canBeBoundary && nonNegotiable, note });
  const special = attribute === "value" && typed;
  return <div className="mt-6 space-y-4 border-t border-border pt-5">
    <label className="block">What would you like to edit?
      <select className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-2" value={attribute} onChange={event => setAttribute(event.target.value as Attribute)}>
        <option value="value">My own position</option><option value="importance">How important this is to me</option>
        <option value="flexibility">My willingness to change my own position</option><option value="acceptablePartner">Partner positions I accept</option><option value="certainty">How settled my position feels</option>
      </select>
    </label>
    {attribute === "value" ? typed ? <p className="text-sm">Use the structured control below to state a new position. Earlier categorical answers remain unchanged until you save a replacement.</p>
      : <label className="block">My position<select className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-2" value={value} onChange={event => setValue(event.target.value)}>
      {feature.options.map(option => <option key={option}>{option}</option>)}</select></label>
      : attribute === "acceptablePartner" ? <fieldset><legend>State acceptance separately; it is never inferred from your own position.</legend>
        <label className="block">Acceptance rule<select className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-2" value={acceptanceType} onChange={event => setAcceptanceType(event.target.value)}>
          <option value="">Unknown · choose only if you want to state acceptance</option><option value="any">Any position on this topic</option>
          {["category", "set"].includes(feature.kind) && <option value="set">Only selected positions</option>}
          {["ordinal", "range"].includes(feature.kind) && <option value="range">Only this numeric range</option>}
          {feature.kind === "timeline" && <option value="conditional">An overlapping closed date window</option>}
        </select></label>
        {acceptanceType === "set" && <><p className="mt-3 text-sm">None selected explicitly means no accepted positions, not “anything”.</p>{feature.options.map(option => <label className="mt-2 flex min-h-11 items-center gap-3" key={option}><input type="checkbox" checked={accepted.includes(option)} onChange={event => setAccepted(current => event.target.checked ? [...current, option] : current.filter(item => item !== option))} />{option}</label>)}</>}
        {acceptanceType === "range" && <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label>Accepted minimum<input className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-2" type="number" min={feature.allowedMin} max={feature.allowedMax} step={feature.kind === "ordinal" ? 0.25 : 1} value={rangeMin} onChange={event => setRangeMin(event.target.value)} /></label>
          <label>Accepted maximum<input className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-2" type="number" min={feature.allowedMin} max={feature.allowedMax} step={feature.kind === "ordinal" ? 0.25 : 1} value={rangeMax} onChange={event => setRangeMax(event.target.value)} /></label>
        </div>}
        {acceptanceType === "conditional" && feature.kind === "timeline" && <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label>Accepted earliest<input className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-2" type="date" value={acceptEarliest} onChange={event => setAcceptEarliest(event.target.value)} /></label>
          <label>Accepted latest<input className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-2" type="date" value={acceptLatest} onChange={event => setAcceptLatest(event.target.value)} /></label>
        </div>}
      </fieldset> : <label className="block">{attribute === "flexibility" ? "My own willingness to change; not consent to a partner's plan" : attribute === "importance" ? "Personal importance" : "How settled I feel"}
        <select className="mt-2 block min-h-11 w-full rounded-lg border border-border bg-background p-2" value={amount} onChange={event => setAmount(Number(event.target.value))}>
          <option value={0}>Not at all</option><option value={0.25}>A little</option><option value={0.5}>Moderately</option><option value={0.75}>Very</option><option value={1}>Completely</option>
        </select>
      </label>}
    {attribute === "value" && <>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={visibility === "shareable"} onChange={event => setVisibility(event.target.checked ? "shareable" : "private")} />Allow sharing this position, never its evidence</label>
      {canBeBoundary ? <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={nonNegotiable} onChange={event => setNonNegotiable(event.target.checked)} />Non-negotiable (first save acceptable partner positions)</label>
        : <p>This is context only, not a partner filter. Consent and protected identity are never negotiable scores.</p>}
    </>}
    <label className="block">Optional private context (not automatically scored)<textarea maxLength={500} className="mt-2 block w-full rounded-lg border border-border bg-background p-3" value={note} onChange={event => setNote(event.target.value)} /></label>
    {special && <TypedAnswerControl key={`${feature.id}:${attribute}`} question={question} busy={busy} saveLabel="Save this control"
      onSave={answer => save(answerValue(question, { optionId: null, answer }))} />}
    <div className="flex flex-wrap gap-3">{!special && <button className={button} type="button"
      disabled={busy || (attribute === "acceptablePartner" && (!acceptanceType || (acceptanceType === "range" && (!rangeMin || !rangeMax)) || (acceptanceType === "conditional" && (!acceptEarliest || !acceptLatest))))}
      onClick={() => save(attribute === "value" ? value : attribute === "acceptablePartner" ?
        acceptanceType === "range" ? { type: "range", min: Number(rangeMin), max: Number(rangeMax) } : acceptanceType === "conditional" ? { type: "conditional", ruleId: "timeline_overlap", args: { earliest: acceptEarliest, latest: acceptLatest } } : acceptanceType === "any" ? { type: "any" } : { type: "set", values: accepted } : amount)}>Save this control</button>}
      {attribute !== "value" && <button type="button" className={button} disabled={busy} onClick={() => onSave({ featureId: state.featureId, attribute, action: "remove", value: null })}>Reset this control to unknown</button>}
    </div>
  </div>;
}
