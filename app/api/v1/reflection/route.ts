import { handleApi } from "@/src/core/api";
import { getReflection } from "@/src/modules/inference/server";

export const GET = handleApi(async ({ actor }) => getReflection(actor.id));
