import { PrivacyRights } from "@/src/modules/trust/components/privacy-rights";
import { PermissionState } from "@/src/modules/trust/components/permission-state";
import { requireRightsActor } from "@/src/core/auth";
import { connection } from "next/server";
import { Suspense } from "react";
async function Content() {
  await connection();
  try { await requireRightsActor(); }
  catch (error) { return <PermissionState error={error} />; }
  return <PrivacyRights />;
}
export default function PrivacyRightsPage() {
  return <Suspense fallback={<p role="status">Loading privacy rights…</p>}><Content /></Suspense>;
}
