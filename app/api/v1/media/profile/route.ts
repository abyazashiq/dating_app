import { handleApi } from "@/src/core/api";
import { listProfileMedia, uploadProfileMedia } from "@/src/modules/chat/media";

export const runtime = "nodejs";
export const GET = handleApi(() => listProfileMedia());
export const POST = handleApi(({ request }) => uploadProfileMedia(request), { maxBodyBytes: 5308416 });
