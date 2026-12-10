import { handleApi } from "@/src/core/api";
import { rpc } from "@/src/core/db";
export const POST = handleApi(async () => rpc<boolean>("touch_activity"));
