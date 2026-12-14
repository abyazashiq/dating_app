import Link from "next/link";
import { Check, LoaderCircle } from "lucide-react";

export function AssessmentProgress({ progress, chapter, loading, busy, error }: {
  progress: { explored: number; total: number; percent: number } | null;
  chapter: boolean; loading: boolean; busy: boolean; error: boolean;
}) {
  const title = chapter ? "Chapter progress" : "Opening path";
  const status = loading ? "Loading your saved progress…" : busy ? "Saving your choice…" :
    error ? "Progress paused · retry your change below" :
    progress && progress.total > 0 && progress.explored === progress.total ? "A good moment to read your reflection" : "Every saved choice is a step forward";
  return <section aria-label="Your assessment progress" className="sticky top-0 z-20 mb-7 rounded-2xl border border-border bg-background/95 px-5 py-4 shadow-sm backdrop-blur-sm">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-xs tabular-nums text-muted-foreground">{progress ? `${progress.explored} of ${progress.total} explored` : "Finding your place"}</p>
    </div>
    <div role={progress || loading ? "progressbar" : undefined} aria-label={chapter ? "Chapter progress" : "Opening path progress"}
      aria-valuemin={progress ? 0 : undefined} aria-valuemax={progress ? progress.total || 1 : undefined}
      aria-valuenow={progress?.explored}
      aria-valuetext={progress ? `${progress.explored} of ${progress.total} prompts explored. Answers and skips count; this is not matching readiness.` : undefined}
      className={`h-2 overflow-hidden rounded-full bg-muted ${loading ? "motion-safe:animate-pulse" : ""}`}>
      <div className={`h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-500 ${busy ? "motion-safe:animate-pulse" : ""}`}
        style={{ width: `${progress?.percent ?? 0}%` }} />
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <p role="status" className="flex items-center gap-2">
        {(loading || busy) ? <LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" /> :
          progress && progress.explored > 0 && !error ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : null}{status}
      </p>
      <Link href="/reflection" prefetch={false} className="inline-flex min-h-8 items-center underline underline-offset-4">Pause &amp; reflect</Link>
    </div>
    <p className="mt-1 text-xs text-muted-foreground">{chapter ? "Answers and skips count. Branches can change this chapter’s length." : "Your opening questions, not the whole question bank."} Your saved place stays with you.</p>
  </section>;
}
