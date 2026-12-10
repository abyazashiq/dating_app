import Link from "next/link";
import { requireActor } from "@/src/core/auth";
import { getResearchDashboard } from "@/src/modules/research";
import { ResearchDashboard } from "@/src/modules/research/components/research-dashboard";
import { PermissionState } from "@/src/modules/trust/components/permission-state";
async function ResearchContent() {
  await connection();
  let data: Awaited<ReturnType<typeof getResearchDashboard>>;
  try {
    data = await getResearchDashboard(await requireActor());
  } catch (error) { return <PermissionState error={error} />; }
  return <main className="mx-auto max-w-5xl px-5 py-12 space-y-8">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">Synthetic research / staff only</p>
      <h1 className="font-serif text-5xl">Patterns, not people.</h1>
      <nav className="flex flex-wrap gap-5 underline"><Link href="/admin/reports">Reports</Link><Link href="/admin/metrics">Operational metrics</Link><Link href="/legal/research">Research notice</Link></nav>
      <ResearchDashboard initial={data} />
    </main>;
}
export default function ResearchPage() {
  return <Suspense fallback={<p role="status">Checking research access…</p>}><ResearchContent /></Suspense>;
}
import { Suspense } from "react";
import { connection } from "next/server";
