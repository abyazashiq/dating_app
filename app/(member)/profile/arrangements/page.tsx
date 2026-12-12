import Link from "next/link";
import { ArrangementEditor } from "@/src/modules/matching/components/arrangement-editor";

export default function ArrangementsPage() {
  return <main className="max-w-3xl mx-auto p-5 space-y-6">
    <h1 className="text-3xl">Alternatives you genuinely permit</h1>
    <p>Private matching declarations, separate from your own flexibility. An alternative is only
      possible when both people independently permit it. It is not romantic interest or an
      agreement to change. Your confirmed hard boundaries still apply.</p>
    <ArrangementEditor />
    <Link className="underline" href="/profile" prefetch={false}>Back to your profile</Link>
  </main>;
}
