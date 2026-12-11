import Link from "next/link";
import { requireActor } from "@/src/core/auth";
export const dynamic = "force-dynamic";
export default async function Page() {
  let administrator = false;
  try {
    const actor = await requireActor();
    if (!["moderator", "admin"].includes(actor.role)) throw new Error("forbidden");
    administrator = actor.role === "admin";
  } catch {
    return <main className="max-w-2xl mx-auto p-8"><h1 className="text-3xl">Staff access required</h1><p>This area is limited to designated evaluation staff.</p><Link href="/settings">Return to settings</Link></main>;
  }
  return <main className="max-w-3xl mx-auto p-8 space-y-5"><h1 className="text-3xl">Evaluation operations</h1>
    <p>No unrestricted private profile browsing. Every research result is labelled synthetic.</p>
    <ul className="space-y-4">{[["reports","Reports & moderation"],["metrics","Operational metrics"],["research","Synthetic aggregate research"],["content","Published content overview"],["plans","Demo plan configuration"]].map(([path,label]) =>
      <li key={path}><Link className="underline" href={`/admin/${path}`}>{label}</Link></li>)}</ul>
    {administrator && <p><Link href="/admin/privacy" className="underline">Deletion retries and retention operations</Link></p>}
  </main>;
}
