import { handleApi, AppError } from "@/src/core/api";
import { getOwnExport } from "@/src/modules/trust";
import { createClient } from "@/lib/supabase/server";
// Explicit POST; the JSON envelope can be saved directly without any public URL.
export const POST = handleApi(async ({ actor }) => {
  const db = await createClient();
  const { data, error } = await db.rpc("check_rate_limit", { p_scope: "privacy-export", p_limit: 2 });
  if (error || !data) throw new AppError("EXPORT_RATE_LIMITED", "Please wait before exporting again.", 429);
  return getOwnExport(actor);
});
