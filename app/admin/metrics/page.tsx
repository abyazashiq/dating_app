import Link from "next/link";
import { requireActor } from "@/src/core/auth";
import { getOperationalMetrics } from "@/src/modules/research";
import { PermissionState } from "@/src/modules/trust/components/permission-state";
const labels: Record<string, string> = {
  members: "Evaluation members", active: "Active account status", paused: "Discovery paused",
  exitedOutcomeUnknown: "Exited — outcome unknown", suspended: "Suspended",
  demoActivations: "Demo membership activations", mutualInterests: "Mutual interests",
  qualifiedIntroductions: "Qualified introductions", positiveExits: "Positive exits",
  dissatisfiedExits: "Dissatisfied exits", selfReportedPositive: "Self-reported positive experience",
  selfReportedDissatisfied: "Self-reported dissatisfaction",
  selfReportedUnknown: "Self-reported unknown / prefer not to say",
  noOutcomeResponse: "No outcome response", inactive30Days: "Last active over 30 days ago",
  lastActiveUnknown: "Last active unknown",
};
async function MetricsContent() {
  await connection();
  let data: Awaited<ReturnType<typeof getOperationalMetrics>>;
  try {
    data = await getOperationalMetrics(await requireActor());
  } catch (error) { return <PermissionState error={error} />; }
  return <main className="mx-auto max-w-5xl px-5 py-12 space-y-8">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">Evaluation operations / staff only</p>
      <h1 className="font-serif text-5xl">Count what we know.</h1>
      <p>All counts describe fictional evaluation accounts, never genuine business results. Inactivity, account exit and relationship success are different. No conversion rate is inferred.</p>
      <p>Denominator: {data.denominator}. Account status and discovery state may overlap.</p>
      <nav className="flex gap-5 underline"><Link href="/admin/reports">Reports</Link><Link href="/admin/research">Synthetic research</Link></nav>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(labels).map(([key, label]) => <div key={key} className="rounded-2xl border p-6">
        <dt>{label}</dt><dd className="mt-4 font-serif text-3xl">{data[key] === null || data[key] === undefined ? "Unavailable" : data[key]}</dd>
      </div>)}</dl>
      <p className="text-sm text-muted-foreground">{data.limitations}</p>
    </main>;
}
export default function MetricsPage() {
  return <Suspense fallback={<p role="status">Checking metrics access…</p>}><MetricsContent /></Suspense>;
}
import { Suspense } from "react";
import { connection } from "next/server";
