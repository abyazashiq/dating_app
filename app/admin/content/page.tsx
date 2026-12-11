import Link from "next/link";
import { requireActor } from "@/src/core/auth";
import { chapters, featureDefinitions, questions } from "@/src/modules/assessment";
export const dynamic = "force-dynamic";
export default async function Page() {
  const actor = await requireActor();
  if (!["moderator", "admin"].includes(actor.role)) return <main className="p-8"><h1>Staff access required</h1></main>;
  return <main className="max-w-4xl mx-auto p-8 space-y-6">
    <h1 className="text-3xl">Published content overview</h1><p>Original locally authored content only. No member responses or private profiles are displayed.</p>
    <p>{featureDefinitions.length} registry entries · {questions.length} prompts · registry versions {[...new Set(featureDefinitions.map(f => f.version))].join(", ")} · question versions {[...new Set(questions.map(q => q.version))].join(", ")}</p>
    <ul className="space-y-4">{chapters.map(c => <li key={c.id}><h2 className="text-xl">{c.title}</h2><p>{questions.filter(q => q.chapterId === c.id).length} prompts · {c.id}</p></li>)}</ul>
    <p>Content changes are reviewed in source control and require a new published version; this screen cannot silently rewrite historical questions.</p>
    <Link className="underline" href="/admin">Back to operations</Link>
  </main>;
}
