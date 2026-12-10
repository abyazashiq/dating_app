"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    try {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) throw new Error("Backend unavailable.");
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.replace("/auth/login");
      router.refresh();
    } catch {
      setMessage("Could not sign out. Please retry.");
    } finally { setBusy(false); }
  };

  return <div className="space-y-2"><Button onClick={logout} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</Button>{message && <p role="alert" className="text-sm">{message}</p>}</div>;
}
