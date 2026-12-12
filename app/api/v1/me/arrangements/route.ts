import { handleApi } from "@/src/core/api";
import { getOwnArrangements, saveOwnArrangements } from "@/src/modules/matching";

export const GET = handleApi(async () => getOwnArrangements());
export const PUT = handleApi(async ({ request }) => saveOwnArrangements(await request.json()));
