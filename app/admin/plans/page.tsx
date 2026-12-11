import Link from "next/link";
import { requireActor } from "@/src/core/auth";
import { PlanEditor } from "@/src/modules/membership/components/plan-editor";
export const dynamic = "force-dynamic";
export default async function Page() {
  const actor = await requireActor();
  if (actor.role !== "admin") return <main className="p-8"><h1>Administrator access required</h1><p>Moderators cannot change pricing or assign roles.</p></main>;
  return <main className="max-w-3xl mx-auto p-8 space-y-6"><h1 className="text-3xl">Demo plans</h1>
    <p>Simulated payments only. Publishing creates an audited immutable version for new orders; no real money is collected.</p><PlanEditor /><Link className="underline" href="/admin">Back to operations</Link></main>;
}
