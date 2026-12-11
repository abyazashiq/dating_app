import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { requireActor } from "@/src/core/auth";
import { AppError } from "@/src/core/errors";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/shell/app-shell";
import { ActivityMarker } from "@/components/shell/activity-marker";

export const dynamic = "force-dynamic";
export default async function MemberLayout({ children }: { children: ReactNode }) {
  let signedOut = false, unavailable = false;
  try { await requireActor(); }
  catch (error) {
    if (error instanceof AppError && error.status === 401) signedOut = true;
    else unavailable = true;
  }
  if (signedOut) redirect("/login");
  if (unavailable) return <main className="max-w-2xl mx-auto p-8 space-y-5">
    <h1 className="text-3xl">Your evaluation space is not ready yet</h1>
    <p>The database may still need configuration, or this account may be unavailable. No personal information has been loaded.</p>
     <Link className="underline" href="/login">Return to sign in</Link> · <Link className="underline" href="/">About this evaluation</Link>
     <p><Link className="underline" href="/privacy-rights" prefetch={false}>Access your own privacy rights</Link></p>
  </main>;
  const db = await createClient();
  const { data: packages } = await db.from("memberships").select("id").limit(1);
  const activated = Boolean(packages?.length);
  const links = activated ? [
    { href: "/discover", label: "Discover" }, { href: "/connections", label: "Connections" },
    { href: "/profile", label: "My story" }, { href: "/settings", label: "Settings" },
  ] : [
    { href: "/onboarding", label: "My story" }, { href: "/assessment", label: "Chapters" },
    { href: "/membership", label: "Membership" }, { href: "/settings", label: "Settings" },
  ];
  return <AppShell links={links} actions={<div className="flex flex-wrap gap-4"><Link href="/profile/preview" className="underline" prefetch={false}>Profile preview</Link><Link href="/notifications" className="underline" prefetch={false}>Updates</Link></div>}><ActivityMarker />{children}</AppShell>;
}
