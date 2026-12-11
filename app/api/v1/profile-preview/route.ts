import { handleApi } from "@/src/core/api";
import { getProfilePreview, setStoryPublished } from "@/src/modules/matching";
export const GET = handleApi(async () => getProfilePreview());
export const POST = handleApi(async ({ request }) => setStoryPublished(await request.json()));
