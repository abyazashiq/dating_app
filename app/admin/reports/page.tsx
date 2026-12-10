import Link from "next/link";
import { requireActor } from "@/src/core/auth";
import { getReports } from "@/src/modules/trust";
import { ModerationQueue } from "@/src/modules/trust/components/moderation-queue";
import { PermissionState } from "@/src/modules/trust/components/permission-state";
import styles from "@/src/modules/trust/components/panel.module.css";
async function ReportsContent() {
  await connection();
  let cases: Awaited<ReturnType<typeof getReports>>;
  try {
    cases = await getReports(await requireActor());
  } catch (error) { return <PermissionState error={error} />; }
  return <main className={styles.page}><p className={styles.eyebrow}>Moderation / evaluation cohort</p><h1 className={styles.title}>Review the case. Respect the person.</h1>
      <nav className={styles.nav}><Link href="/admin/metrics">Metrics</Link><Link href="/admin/research">Synthetic research</Link><Link href="/settings">Settings</Link></nav>
      <ModerationQueue initialCases={cases} /></main>;
}
export default function ReportsPage() {
  return <Suspense fallback={<p role="status">Checking moderator access…</p>}><ReportsContent /></Suspense>;
}
import { Suspense } from "react";
import { connection } from "next/server";
