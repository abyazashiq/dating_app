import { handleApi } from "@/src/core/api";
import { getNotifications } from "@/src/modules/chat";
export const GET = handleApi(async () => getNotifications());
