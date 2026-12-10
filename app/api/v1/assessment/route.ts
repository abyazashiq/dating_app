import { handleApi } from "@/src/core/api";
import { assessmentCommandSchema, getAssessment, saveAssessment } from "@/src/modules/assessment/server";

export const GET = handleApi(async ({ actor, request }) =>
  getAssessment(actor.id, new URL(request.url).searchParams.get("chapter") ?? undefined));
export const POST = handleApi(async ({ actor, request }) =>
  saveAssessment(actor.id, assessmentCommandSchema.parse(await request.json())));
