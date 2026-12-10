import { handleApi } from "@/src/core/api";
import { getRecommendations } from "@/src/modules/matching";
export const GET = handleApi(async () => getRecommendations());
