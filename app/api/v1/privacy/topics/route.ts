import { handleApi } from "@/src/core/api";
import { listOwnTopics, withdrawOwnTopic } from "@/src/modules/trust";
export const GET = handleApi(async () => listOwnTopics(), { auth: "rights" });
export const POST = handleApi(async ({ request }) => withdrawOwnTopic(await request.json()), { auth: "rights" });
