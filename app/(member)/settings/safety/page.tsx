import Link from "next/link";
import { requireActor } from "@/src/core/auth";
import { SafetyControls } from "@/src/modules/trust/components/safety-controls";
import { PermissionState } from "@/src/modules/trust/components/permission-state";
import styles from "@/src/modules/trust/components/panel.module.css";
async function SafetyContent({ searchParams }: { searchParams: Promise<{ target?: string }> }) {
  await connection();
  try { await requireActor(); } catch (error) { return <PermissionState error={error} />; }
  const { target } = await searchParams;
  return <main className={styles.page}><p className={styles.eyebrow}>Your safety</p><h1 className={styles.title}>A boundary needs no explanation.</h1>
    <p className={styles.intro}>For immediate danger, contact local emergency services. This evaluation does not provide emergency response or 24/7 human moderation.</p>
    <SafetyControls initialTarget={typeof target === "string" ? target.slice(0, 36) : ""} />
    <Link className={styles.button} href="/settings">Back to settings</Link></main>;
}
export default function SafetyPage(props: { searchParams: Promise<{ target?: string }> }) {
  return <Suspense fallback={<p role="status">Loading private safety controls…</p>}><SafetyContent {...props} /></Suspense>;
}
import { Suspense } from "react";
import { connection } from "next/server";
