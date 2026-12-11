/**
 * Missing backend allows honest public setup pages; a configured backend must
 * never start with incompatible evaluation/payment flags or an unsafe live URL.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.NEXT_PUBLIC_SUPABASE_URL) return;
  const { assertEvaluationConfig } = await import("@/src/core/config");
  assertEvaluationConfig();
  if (!process.env.APP_BASE_URL) throw new Error("APP_BASE_URL is required for configured evaluation services.");
  const url = new URL(process.env.APP_BASE_URL);
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    throw new Error("A deployed evaluation app requires an HTTPS APP_BASE_URL.");
  }
}
