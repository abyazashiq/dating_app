import { requireActor } from "@/src/core/auth";
import { AppError } from "@/src/core/errors";
import { DeletionJobs } from "@/src/modules/trust/components/deletion-jobs";
import { PermissionState } from "@/src/modules/trust/components/permission-state";
import { connection } from "next/server";
import { Suspense } from "react";
async function Content() {
  await connection();
  try {
    const actor = await requireActor();
    if (actor.role !== "admin") throw new AppError("FORBIDDEN", "Administrator access is required.", 403);
  } catch (error) { return <PermissionState error={error} />; }
  return <DeletionJobs />;
}
export default function Page() { return <Suspense fallback={<p>Loading deletion operations…</p>}><Content /></Suspense>; }
