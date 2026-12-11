import { handleApi } from "@/src/core/api";
import { getDeletionJobs } from "@/src/modules/trust";
import { z } from "zod";
export const GET = handleApi(async ({ actor, request }) => {
  const id = z.uuid().optional().parse(new URL(request.url).searchParams.get("requestId") ?? undefined);
  return getDeletionJobs(actor, id);
});
