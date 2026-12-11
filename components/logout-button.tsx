"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export function LogoutButton() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    try {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) throw new Error("Backend unavailable.");
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      try {
        if ("caches" in window) {
          const names = await caches.keys();
          await Promise.all(names.filter(name => name.startsWith("common-ground-public-")).map(name => caches.delete(name)));
        }
        navigator.serviceWorker?.controller?.postMessage({ type: "CLEAR_APP_CACHES" });
      } finally {
        // Even blocked Cache Storage must not retain the private router/JS view.
        window.location.replace(new URL("/login", window.location.origin).href);
      }
    } catch {
      setMessage("Could not sign out. Please retry.");
    } finally { setBusy(false); }
  };

  return <div className="space-y-2"><Button onClick={logout} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</Button>{message && <p role="alert" className="text-sm">{message}</p>}</div>;
}
