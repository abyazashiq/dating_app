import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/src/core/database.generated";

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions: {
        path: "/", sameSite: "lax",
        secure: typeof window !== "undefined" && window.location.protocol === "https:",
      },
    },
  );
}
