import { handleApi } from "@/src/core/api";
import { membership } from "@/src/modules/membership";
export const GET = handleApi(async () => membership.getBalance());
