import { handleApi } from "@/src/core/api";
import { refreshRecommendations } from "@/src/modules/matching";
export const POST = handleApi(async () => refreshRecommendations());
