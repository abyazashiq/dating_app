"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { clientApi } from "@/src/core/client-api";
import type { ConnectionSummary } from "../types";
export function ConnectionList() {
  const [connections, setConnections] = useState<ConnectionSummary[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { clientApi<ConnectionSummary[]>("/connections").then(setConnections).catch(e => setError(e.message)); }, []);
  return <section className="space-y-5">
    <p>Conversation is included. No game or introduction confirmation is required to keep talking.</p>
    {error && <p role="alert">{error}</p>}
    {!connections && !error && <p role="status">Loading shared spaces…</p>}
    {connections?.length === 0 && <p>No mutual connections yet. <Link className="underline" href="/discover">Explore a few possibilities</Link>.</p>}
    {connections?.map(c => <article className="border rounded-2xl p-5" key={c.id}>
      <h2 className="text-xl"><Link className="underline" href={`/connections/${c.id}`}>{c.display_name}</Link></h2><p>{c.state} · fictional evaluation profile</p>
    </article>)}
  </section>;
}
