"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { answerValue, chapters, featureDefinitions, formatFeatureValue, getQuestion, nextInitialQuestion, nextQuestion, questionById } from "@/src/modules/assessment";
import type { AssessmentSnapshot, FeatureState, Question } from "@/src/modules/assessment";
import { TypedAnswerControl } from "./typed-answer-control";
import { AssessmentProgress } from "./assessment-progress";
import { assessmentProgress } from "../progress";
import { questionSupportingCopy } from "../presentation";

type Story = AssessmentSnapshot & { profileVersion: number; states: FeatureState[]; refinementUnlocked: boolean; readiness?: { ready: boolean } };
type PendingCommand = Record<string, unknown>;
const button = "min-h-11 rounded-xl border border-border px-4 py-3 text-left hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50";

export function AssessmentWorkspace({ chapterId }: { chapterId?: string }) {
  const [story, setStory] = useState<Story | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [edited, setEdited] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState<PendingCommand | null>(null);
  const sending = useRef(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [refining, setRefining] = useState(!!chapterId);
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/assessment", { cache: "no-store" });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error.message);
      setStory(result.data); setError("");
      setPending(null); setSelected(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Your saved story could not be loaded. Check your connection and retry."); }
  }, []);
  useEffect(() => {
    let active = true;
    void fetch("/api/v1/assessment", { cache: "no-store" }).then(response => response.json()).then(result => {
      if (!result.ok) throw new Error(result.error.message);
      if (active) setStory(result.data);
    }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : "Your story could not be loaded. Check your connection."); });
    return () => { active = false; };
  }, []);
  async function send(input: PendingCommand) {
    if (!story || sending.current) return;
    sending.current = true;
    setBusy(true); setError(""); setSaved(false);
    const command = pending ?? { ...input, expectedRevision: story.revision, idempotencyKey: crypto.randomUUID() };
    setPending(command);
    try {
      const response = await fetch("/api/v1/assessment", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(command), cache: "no-store",
      });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error.message);
      setStory(result.data); setPending(null); setEdited(null); setSaved(true); setSelected(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Connection lost. This answer is not confirmed saved. Retry or reload your saved story."); }
    finally { sending.current = false; setBusy(false); }
  }
  // Cache derived selection across status/selection renders, not across saved
  // snapshots. A confirmed change always invalidates this calculation.
  const progress = useMemo(() => story ? assessmentProgress(story) : null, [story]);
  const question: Question | null = useMemo(() => story ? (edited ? questionById.get(edited) ?? null :
    progress?.complete ? (refining && story.refinementUnlocked ? nextQuestion(story, chapterId) : null) : nextInitialQuestion(story, chapterId)) : null, [story, edited, chapterId, refining, progress]);
  const chapter = chapters.find(item => item.id === (question?.chapterId ?? chapterId));
  const purposes = [...new Set(featureDefinitions.flatMap(feature => feature.consentPurpose ? [feature.consentPurpose] : []))];
  const moments = story?.responses.filter(response => response.active && response.status === "answered").length ?? 0;
  const recapStates = story?.states.filter(state => state.value !== null && !state.conflict &&
    (!chapterId || questionById.get(state.featureId)?.chapterId === chapterId)).slice(-3) ?? [];
  function saveAnswer(optionId: string | null, answer?: Parameters<typeof answerValue>[1]["answer"]) {
    if (!question || sending.current) return;
    setSelected(optionId);
    if (question.clarification) {
      const feature = featureDefinitions.find(feature => feature.id === question.featureIds[0])!;
      void send({ type: "correction", featureId: feature.id, attribute: "value", action: "correct",
        value: answerValue(question, { optionId, answer }), definitionVersion: feature.version });
    } else void send({ type: "answer", questionId: question.id, questionVersion: question.version, status: "answered", optionId, ...(answer ? { answer } : {}) });
  }
  return <main className="mx-auto max-w-5xl px-5 py-10 text-foreground">
    <AssessmentProgress progress={progress} loading={!story && !error} busy={busy} error={!!error} refining={refining && !!progress?.complete && !!story?.refinementUnlocked} refinementUnlocked={story?.refinementUnlocked ?? false} additionalAnswered={Math.max(0, moments - (progress?.answered ?? 0))} />
    <header className="mb-10 max-w-2xl">
      <p className="mb-3 text-sm uppercase tracking-widest text-muted-foreground">{refining && progress?.complete && story?.refinementUnlocked ? "Refine your matching profile" : "Your starting point"}</p>
      <h1 className="font-serif text-4xl leading-tight">A little more about your life.</h1>
      <p className="mt-4 text-muted-foreground">{progress?.complete ? "Your initial assessment is complete. Review your recap, then choose your next step." : "Answer five questions in each of eight life areas to build your starting matching profile. You can stop and come back; each answer saves as you go."}</p>
      <nav className="mt-5 flex flex-wrap gap-4 text-sm underline" aria-label="Story navigation">
        {progress?.complete && <Link href="/reflection" prefetch={false}>Review your recap</Link>}
        <Link href="/assessment" prefetch={false}>Initial assessment</Link>
        <Link href="/onboarding" prefetch={false}>Pause and return to essentials</Link>
      </nav>
    </header>
    {error && <section role="alert" className="mb-6 rounded-xl border border-destructive p-5">
      <p>{error}</p><p className="mt-2 text-sm">Offline answers are not stored on this device.</p>
      <div className="mt-3 flex gap-3">
        {pending && <button className={button} disabled={busy} onClick={() => void send(pending)}>Retry same change</button>}
        <button className={button} disabled={busy} onClick={() => void load()}>Reload saved story</button>
      </div>
    </section>}
    {!story && !error && <section role="status" className="max-w-2xl rounded-2xl border bg-card p-8">
      <p className="flex items-center gap-3 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />Loading your saved place…</p>
      <div aria-hidden="true" className="mt-6 space-y-4 motion-safe:animate-pulse"><div className="h-8 w-3/4 rounded bg-muted" /><div className="h-4 w-full rounded bg-muted" /><div className="grid gap-3 pt-4 sm:grid-cols-2">{[0, 1, 2, 3].map(item => <div key={item} className="h-24 rounded-xl bg-muted" />)}</div></div>
    </section>}
    {story && <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_16rem]">
      <section aria-busy={busy}>
        <p role="status" aria-live="polite" className="mb-4 flex min-h-6 items-center gap-2 text-sm text-muted-foreground">{busy ? <><LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />Saving your choice…</> : saved ? <><Check aria-hidden="true" className="h-4 w-4" />Saved · pick up here whenever you like</> : `${moments} ${moments === 1 ? "choice" : "choices"} saved · go at your own pace`}</p>
        {question ? <article key={question.id} className="rounded-2xl border border-border bg-card p-6 md:p-8">
          <p className="text-sm text-muted-foreground">{chapter?.title}{question.format === "scenario" ? " · a hypothetical moment" : question.format === "tradeoff" ? " · choose a contact plan" : " · quick choice"}{edited ? " · revisiting a choice" : ""}</p>
          <h2 className="mt-4 font-serif text-2xl" tabIndex={-1}>{question.prompt}</h2>
          {questionSupportingCopy(question.context) && <p className="mt-4 text-sm text-muted-foreground">{questionSupportingCopy(question.context)}</p>}
          {question.clarification && <p className="mt-4 text-sm">Your earlier choices differed across moments. Choosing below explicitly corrects this detail and takes priority over those observations. You can instead review the evidence in your reflection.</p>}
          {story.responses.filter(response => response.questionId === question.id && response.status === "answered").map(response => <p key={response.id} className="mt-3 text-sm">Previously: {formatFeatureValue(answerValue(getQuestion(response.questionId, response.questionVersion)!, response))}{response.questionVersion !== question.version ? " · saved under an earlier question version; not converted automatically" : ""}</p>)}
          {["choice", "scenario", "tradeoff"].includes(question.format) ? <div className={`mt-7 grid gap-3 ${question.format === "choice" && question.options.every(option => option.label.length < 65) ? "sm:grid-cols-2" : ""}`} role="group" aria-label="Choose an answer">
            {question.options.map((option, index) => <button className={`${button} group flex min-h-24 items-center gap-3 transition-colors ${selected === option.id ? "border-primary bg-primary/10" : "bg-background hover:border-primary/50"} disabled:opacity-70`} key={option.id} disabled={busy || !!pending}
              aria-pressed={selected === option.id} onClick={() => saveAnswer(option.id)}>
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-medium">{selected === option.id && busy ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : String.fromCharCode(65 + index)}</span>
              <span className="flex-1">{option.label}</span><ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 opacity-40 group-hover:opacity-100" />
            </button>)}
          </div> : <TypedAnswerControl key={`${question.id}:${question.version}`} question={question} busy={busy || !!pending}
            initial={story.responses.find(response => response.questionId === question.id && response.questionVersion === question.version)?.answer}
            onSave={answer => saveAnswer(null, answer)} saveLabel={question.clarification ? "Save this explicit clarification" : undefined} />}
          <div className="mt-5 flex flex-wrap gap-3">
            {question.skipAllowed && <button className={button} disabled={busy || !!pending}
              onClick={() => void send({ type: "answer", questionId: question.id, questionVersion: question.version, status: "skipped", optionId: null })}>Not sure / skip for now</button>}
            {edited && <button className={button} disabled={busy} onClick={() => setEdited(null)}>Back to recommended question</button>}
          </div>
          {!question.skipAllowed && <p className="mt-4 text-sm text-muted-foreground">This explicit goal is needed before introductions. You can choose an uncertain position, or pause and return later.</p>}
        </article> : <article className="rounded-2xl border border-border p-8">
          <h2 className="font-serif text-2xl">{progress?.complete ? "Your initial assessment is complete" : "Continue with another area"}</h2>
          <p className="mt-3">{progress?.complete ? "Review your recap below before choosing your next step." : "Choose the recommended path to finish the remaining areas, or reopen a skipped question below."}</p>
          {!progress?.complete && <Link className="mt-5 inline-block underline" href="/assessment" prefetch={false}>Continue the initial assessment</Link>}
        </article>}
        {progress?.complete && story.states.some(state => state.conflict) && <section className="mt-6 rounded-xl border border-border p-5">
          <h2 className="font-serif text-xl">A detail to clarify</h2><p className="mt-2 text-sm">Some choices differ across moments. We have not averaged them into a position.</p>
          <ul className="mt-3 space-y-2">{story.states.filter(state => state.conflict).slice(0, 3).map(state => <li key={state.featureId}><Link className="underline" prefetch={false} href={`/reflection#${state.featureId}`}>Clarify {featureDefinitions.find(feature => feature.id === state.featureId)?.reflectionContext}</Link></li>)}</ul>
        </section>}
        {progress?.complete && !question && <section className="mt-6 rounded-xl border border-border p-5">
          <h2 className="font-serif text-xl">Your recap</h2>
          {recapStates.map(state => <div key={state.featureId} className="mt-4">
            <p>For {featureDefinitions.find(feature => feature.id === state.featureId)?.reflectionContext}, you chose “{formatFeatureValue(state.value)}”.</p>
            <div className="mt-2 flex flex-wrap gap-3 text-sm">
              <button className={button} disabled={busy || !!pending} onClick={() => void send({ type: "correction", featureId: state.featureId, attribute: "value", action: "confirm", value: state.value, definitionVersion: state.valueDefinitionVersion ?? 2, visibility: state.visibility, nonNegotiable: state.nonNegotiable, note: typeof state.context.note === "string" ? state.context.note : "" })}>This fits</button>
              <Link className={`${button} inline-block`} prefetch={false} href={`/reflection#${state.featureId}`}>Partly / not quite · edit this detail</Link>
            </div>
          </div>)}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className={`${button} bg-primary text-primary-foreground`} href="/reflection" prefetch={false}>Review your full recap</Link>
            {story.readiness?.ready && <Link className={button} href={story.refinementUnlocked ? "/discover" : "/availability"} prefetch={false}>{story.refinementUnlocked ? "View matches" : "Check availability & activate membership"}</Link>}
            {!story.readiness?.ready && <p className="text-sm">Review your relationship essentials in the full recap before checking for matches.</p>}
            {story.refinementUnlocked ? <button className={button} disabled={busy} onClick={() => setRefining(true)}>Add optional answers</button> : <p className="text-sm text-muted-foreground">Membership unlocks matches and optional further questions.</p>}
          </div>
        </section>}
        {refining && progress?.complete && question && <button className={`${button} mt-5`} disabled={busy || !!pending} onClick={() => { setRefining(false); setEdited(null); }}>Finish for now & review updated recap</button>}
        {story.responses.filter(response => response.active && (!chapterId || questionById.get(response.questionId)?.chapterId === chapterId)).length > 0 &&
          <details className="mt-7 rounded-xl border border-border p-5">
            <summary className="cursor-pointer">Revisit or reopen a choice</summary>
            <ul className="mt-4 space-y-3">{story.responses.filter(response => response.active && (!chapterId || questionById.get(response.questionId)?.chapterId === chapterId)).map(response => {
              const prior = questionById.get(response.questionId)!;
              return <li key={response.id}><button className={`${button} w-full text-sm`} disabled={busy || !!pending}
                onClick={() => response.status === "skipped" ? void send({ type: "reopen", questionId: prior.id }) : setEdited(prior.id)}>
                {response.status === "skipped" ? "Reopen: " : "Edit: "}{prior.prompt}
              </button></li>;
            })}</ul>
          </details>}
      </section>
      <aside className="space-y-8">
        {story.refinementUnlocked && progress?.complete && <section><h2 className="font-serif text-xl">Explore further</h2>
          <ul className="mt-3 space-y-3">{chapters.map(item => <li key={item.id}><Link className="block rounded-lg p-2 underline underline-offset-4" prefetch={false} href={`/assessment/${item.id}`}>{item.title}</Link></li>)}</ul>
        </section>}
        {!progress?.complete && <section className="rounded-xl border p-5">
          <h2 className="font-serif text-xl">Your path to matches</h2>
          <ol className="mt-3 list-inside list-decimal space-y-3 text-sm">
            <li>Answer five questions in each of eight areas.</li>
            <li>Review your recap and matching essentials.</li>
            <li>Check availability and activate membership.</li>
            <li>View matches, or add optional answers to refine them.</li>
          </ol>
        </section>}
        {(story.refinementUnlocked || story.consentPurposes.length > 0) && <details className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer">Optional private topics</summary>
          <p className="my-3 text-sm text-muted-foreground">Optional topics are not needed for the initial assessment. Turning a topic off deletes its answers and corrections.</p>
          {purposes.map(purpose => <label className="mb-4 flex min-h-11 items-center gap-3 text-sm" key={purpose}>
            <input type="checkbox" checked={story.consentPurposes.includes(purpose)} disabled={busy || !!pending || (!story.refinementUnlocked && !story.consentPurposes.includes(purpose))} onChange={event => void send({ type: "consent", purpose, enabled: event.target.checked })} />
            {purpose.replace("assessment:", "").replaceAll(".", " · ")}
          </label>)}
        </details>}
        <p className="text-sm text-muted-foreground">{progress?.complete ? "Activate membership to view matches and add optional detail. Extra answers refine the evidence used for future recommendations." : "Five answered questions per area are needed before your recap. Skips do not count toward that total."}</p>
      </aside>
    </div>}
  </main>;
}
