import Link from "next/link";
import { Check, LoaderCircle } from "lucide-react";
import type { assessmentProgress } from "../progress";

export function AssessmentProgress({ progress, loading, busy, error, refining, refinementUnlocked, additionalAnswered }: {
  progress: ReturnType<typeof assessmentProgress> | null;
  loading: boolean; busy: boolean; error: boolean; refining: boolean; refinementUnlocked: boolean;
  additionalAnswered: number;
}) {
  const title = refining ? "Optional refinement" : "Initial assessment";
  const current = progress?.areas.find(area => area.completed < area.required);
  const status = loading ? "Loading your saved progress…" : busy ? "Saving your choice…" :
    error ? "Progress paused · retry your change below" :
    refining ? `${additionalAnswered} additional answers saved · finish whenever you like` :
    progress?.complete ? "Your recap is ready below" : current ? `${current.label} · ${current.completed} of 5 answered` : "Five answers in each of eight areas";
  return <section aria-label="Your assessment progress" className="sticky top-0 z-20 mb-7 rounded-2xl border border-border bg-background/95 px-5 py-4 shadow-sm backdrop-blur-sm">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-xs tabular-nums text-muted-foreground">{refining ? "40/40 initial answers complete" : progress ? `${progress.answered} of ${progress.total} answered` : "Finding your place"}</p>
    </div>
    <div role={progress || loading ? "progressbar" : undefined} aria-label="Initial assessment progress"
      aria-valuemin={progress ? 0 : undefined} aria-valuemax={progress ? progress.total || 1 : undefined}
      aria-valuenow={progress?.explored}
      aria-valuetext={progress ? `${progress.answered} of 40 initial answers saved. Five answers in each of eight areas. Skips do not count.` : undefined}
      className={`h-2 overflow-hidden rounded-full bg-muted ${loading ? "motion-safe:animate-pulse" : ""}`}>
      <div className={`h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-500 ${busy ? "motion-safe:animate-pulse" : ""}`}
        style={{ width: `${progress?.percent ?? 0}%` }} />
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <p role="status" className="flex items-center gap-2">
        {(loading || busy) ? <LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" /> :
          progress && progress.explored > 0 && !error ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : null}{status}
      </p>
      <Link href={progress?.complete ? "/reflection" : "/profile"} prefetch={false} className="inline-flex min-h-8 items-center underline underline-offset-4">{progress?.complete ? "Review recap" : "Pause for now"}</Link>
    </div>
    <p className="mt-1 text-xs text-muted-foreground">{progress?.complete
      ? refinementUnlocked ? "View matches or add optional answers to refine your profile." : "Next: review your recap, then activate membership to view matches."
      : `${progress ? `${progress.remaining} answers left. ` : ""}Then recap → membership → matches. You can leave and resume anytime.`}</p>
    {progress && <details className="mt-2 text-xs"><summary className="cursor-pointer py-1">Your eight areas · 5 answers each</summary>
      <ul className="mt-2 grid gap-x-4 gap-y-2 sm:grid-cols-2">{progress.areas.map(area => <li key={area.id} className="flex justify-between gap-3"><span>{area.label}</span><span className="tabular-nums">{area.completed}/5</span></li>)}</ul>
    </details>}
  </section>;
}
