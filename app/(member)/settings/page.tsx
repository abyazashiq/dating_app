import { requireActor } from "@/src/core/auth";
import { SettingsPanel } from "@/src/modules/trust/components/settings-panel";
import { PermissionState } from "@/src/modules/trust/components/permission-state";
async function SettingsContent() {
  await connection();
  try { await requireActor(); } catch (error) { return <PermissionState error={error} />; }
  return <SettingsPanel />;
}
export default function SettingsPage() {
  return <Suspense fallback={<p role="status">Loading private settings…</p>}><SettingsContent /></Suspense>;
}
import { Suspense } from "react";
import { connection } from "next/server";
