import { handleApi } from "@/src/core/api";
import { listProfileMedia, uploadProfileMedia } from "@/src/modules/chat/media";
import { PROFILE_MULTIPART_MAX_BYTES } from "@/src/core/media-limits";

export const runtime = "nodejs";
export const GET = handleApi(() => listProfileMedia());
export const POST = handleApi(({ request }) => uploadProfileMedia(request), { maxBodyBytes: PROFILE_MULTIPART_MAX_BYTES });
