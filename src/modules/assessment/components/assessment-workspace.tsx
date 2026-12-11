"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { chapters, featureDefinitions, nextQuestion, questionById } from "@/src/modules/assessment";
import type { AssessmentSnapshot, FeatureState, Question } from "@/src/modules/assessment";

type Story = AssessmentSnapshot & { profileVersion: number; states: FeatureState[] };
type PendingCommand = Record<string, unknown>;
const button = "min-h-11 rounded-xl border border-border px-4 py-3 text-left hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50";

export function AssessmentWorkspace({ chapterId }: { chapterId?: string }) {
  const [story, setStory] = useState<Story | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [edited, setEdited] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState<PendingCommand | null>(null);
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/assessment", { cache: "no-store" });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error.message);
      setStory(result.data); setError("");
      setPending(null);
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
    if (!story || busy) return;
    setBusy(true); setError(""); setSaved(false);
    const command = pending ?? { ...input, expectedRevision: story.revision, idempotencyKey: crypto.randomUUID() };
    setPending(command);
    try {
      const response = await fetch("/api/v1/assessment", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(command), cache: "no-store",
      });
      const result = await response.json();
      if (!result.ok) throw new Error(result.error.message);
      setStory(result.data); setPending(null); setEdited(null); setSaved(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Connection lost. This answer is not confirmed saved. Retry or reload your saved story."); }
    finally { setBusy(false); }
  }
  const question: Question | null = story ? (edited ? questionById.get(edited) ?? null : nextQuestion(story, chapterId)) : null;
  const chapter = chapters.find(item => item.id === (question?.chapterId ?? chapterId));
  const purposes = [...new Set(featureDefinitions.flatMap(feature => feature.consentPurpose ? [feature.consentPurpose] : []))];
  return <main className="mx-auto max-w-5xl px-5 py-10 text-foreground">
    <header className="mb-10 max-w-2xl">
      <p className="mb-3 text-sm uppercase tracking-widest text-muted-foreground">Your story · private by default</p>
      <h1 className="font-serif text-4xl leading-tight">A little more about your life.</h1>
      <p className="mt-4 text-muted-foreground">One choice at a time. There are no right answers. Each answer saves to your account; stopping does not erase your place.</p>
      <nav className="mt-5 flex flex-wrap gap-4 text-sm underline" aria-label="Story navigation">
        <Link href="/reflection" prefetch={false}>Read your reflection</Link>
        <Link href="/assessment" prefetch={false}>Recommended path</Link>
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
    {!story && !error && <p role="status">Loading your saved place…</p>}
    {story && <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_16rem]">
      <section aria-busy={busy}>
        <p role="status" aria-live="polite" className="mb-4 min-h-6 text-sm text-muted-foreground">{busy ? "Saving to your account…" : saved ? "Saved. You can stop here and resume later." : ""}</p>
        {question ? <article key={question.id} className="rounded-2xl border border-border bg-card p-6 md:p-8">
          <p className="text-sm text-muted-foreground">{chapter?.title}{question.format === "scenario" ? " · a hypothetical moment" : question.format === "tradeoff" ? " · choose a contact plan" : " · quick choice"}{edited ? " · revisiting a choice" : ""}</p>
          <h2 className="mt-4 font-serif text-2xl" tabIndex={-1}>{question.prompt}</h2>
          <p className="mt-4 text-sm text-muted-foreground">{question.context}</p>
          {story.responses.some(response => response.questionId === question.id && response.status === "answered") && <p className="mt-3 text-sm">Previously: {question.options.find(option => option.id === story.responses.find(response => response.questionId === question.id)?.optionId)?.label}</p>}
          <div className={`mt-7 grid gap-3 ${question.format === "choice" ? "sm:grid-cols-2" : ""}`} role="group" aria-label="Choose an answer">
            {question.options.map(option => <button className={`${button} min-h-24 bg-background`} key={option.id} disabled={busy || !!pending}
              onClick={() => void send({ type: "answer", questionId: question.id, questionVersion: question.version, status: "answered", optionId: option.id })}>{option.label}</button>)}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {question.skipAllowed && <button className={button} disabled={busy || !!pending}
              onClick={() => void send({ type: "answer", questionId: question.id, questionVersion: question.version, status: "skipped", optionId: null })}>Not sure / skip for now</button>}
            {edited && <button className={button} disabled={busy} onClick={() => setEdited(null)}>Back to recommended question</button>}
          </div>
          {!question.skipAllowed && <p className="mt-4 text-sm text-muted-foreground">This explicit goal is needed before introductions. You can choose an uncertain position, or pause and return later.</p>}
        </article> : <article className="rounded-2xl border border-border p-8">
          <h2 className="font-serif text-2xl">A good place to pause.</h2>
          <p className="mt-3">There are no more applicable unanswered choices here. Explore another chapter or review what you have told us.</p>
          <Link className="mt-5 inline-block underline" href="/reflection" prefetch={false}>Read and correct your reflection</Link>
        </article>}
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
        <section><h2 className="font-serif text-xl">Choose a chapter</h2>
          <ul className="mt-3 space-y-3">{chapters.map(item => <li key={item.id}><Link className="block rounded-lg p-2 underline underline-offset-4" prefetch={false} href={`/assessment/${item.id}`}>{item.title}</Link></li>)}</ul>
        </section>
        <details className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer">Optional private topics</summary>
          <p className="my-3 text-sm text-muted-foreground">Off by default. Permission allows explicit private answers only. No sensitive identity is inferred. Turning a topic off deletes its answers and corrections. Refusal does not lower your readiness.</p>
          {purposes.map(purpose => <label className="mb-4 flex min-h-11 items-center gap-3 text-sm" key={purpose}>
            <input type="checkbox" checked={story.consentPurposes.includes(purpose)} disabled={busy || !!pending} onChange={event => void send({ type: "consent", purpose, enabled: event.target.checked })} />
            {purpose.replace("assessment:", "").replaceAll(".", " · ")}
          </label>)}
        </details>
        <p className="text-sm text-muted-foreground">What you skip says nothing about who you are. Coverage describes what we have discussed, not how accurately we know you.</p>
      </aside>
    </div>}
  </main>;
}
