import { handleApi } from "@/src/core/api";
import { setDiscovery } from "@/src/modules/connections";
import { z } from "zod";
export const PATCH = handleApi(async ({ request }) => {
  const input = z.object({ state: z.enum(["active", "paused", "exited"]) }).parse(await request.json());
  return setDiscovery(input.state);
});
