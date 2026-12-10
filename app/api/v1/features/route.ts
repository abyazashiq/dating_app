import { handleApi } from "@/src/core/api";
import { correctFeature } from "@/src/modules/inference/server";

export const POST = handleApi(async ({ actor, request }) => correctFeature(actor.id, await request.json()));
