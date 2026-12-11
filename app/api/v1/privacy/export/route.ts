import { handleApi } from "@/src/core/api";
import { getOwnExport } from "@/src/modules/trust";
// Explicit POST; the JSON envelope can be saved directly without any public URL.
export const POST = handleApi(async ({ actor }) => {
  return getOwnExport(actor);
}, { auth: "rights" });
