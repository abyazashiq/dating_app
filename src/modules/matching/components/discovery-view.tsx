"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { clientApi } from "@/src/core/client-api";
import type { Recommendation } from "../types";
export function DiscoveryView({ selectedId }: { selectedId?: string }) {
  const router = useRouter();
  const [cards, setCards] = useState<Recommendation[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(true);
  useEffect(() => { clientApi<Recommendation[]>("/discover").then(setCards).catch(e => setMessage(e.message)).finally(() => setBusy(false)); }, []);
  async function refresh() {
    setBusy(true); setMessage("");
    try { setCards(await clientApi<Recommendation[]>("/discover/refresh", "POST", {})); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }
  async function choose(id: string, action: "interest" | "pass") {
    setBusy(true);
    try {
      const result = await clientApi<{ connectionId: string | null }>(`/discover/${id}/${action}`, "POST", { requestKey: crypto.randomUUID() });
      setCards(cards.filter(x => x.id !== id));
      if (result.connectionId) router.push(`/connections/${result.connectionId}`);
      else setMessage(action === "interest" ? "Your interest is saved. A connection needs independent consent from both people." : "Passed. You don’t need to explain why.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }
  const shown = selectedId ? cards.filter(c => c.id === selectedId) : cards;
  return <section className="space-y-5">
    <p>A small set to explore, not an endless feed. Every person here is fictional evaluation data.</p>
    {message && <p role="status">{message}</p>}
    {busy && <p role="status">Loading your saved introductions…</p>}
    {!busy && !shown.length && <p>No open cards right now. Find a fresh set using your latest answers and preferences.</p>}
    <div className="grid gap-5 md:grid-cols-2">{shown.map(card => <article className="border rounded-2xl p-6 space-y-4" key={card.id}>
      {card.avatar_media_id
        ? <Image src={`/api/v1/media/${card.avatar_media_id}`} alt={`${card.display_name}'s self-published fictional profile image`} width={320} height={320} unoptimized className="rounded-2xl object-cover" />
        : <div aria-hidden className="text-5xl">◒</div>}
      <p className="text-sm">Fictional evaluation profile</p>
      <h2 className="text-2xl">{card.display_name}, {card.age}</h2><p>{card.city}</p><p>{card.bio}</p>
      {card.sharedStory?.map(item => <p key={item.topic}><strong>{item.topic}: </strong>{Array.isArray(item.position) ? item.position.join(", ") : item.position}</p>)}
      <h3>{card.label}</h3><ul>{card.explanation.map((reason, i) => <li key={i}>{reason}</li>)}</ul>
      <p>Still learning: a conversation can add context that a profile cannot.</p>
      {!selectedId && <Link className="underline" href={`/discover/${card.id}`}>Read their story</Link>}
      <div className="flex gap-3"><button className="border rounded-xl px-4 py-3" disabled={busy} onClick={() => choose(card.id, "interest")}>I’d like to connect</button>
        <button className="border rounded-xl px-4 py-3" disabled={busy} onClick={() => choose(card.id, "pass")}>Pass</button></div>
    </article>)}</div>
    <button className="border rounded-xl px-5 py-3" disabled={busy} onClick={refresh}>Find matches from latest answers</button>
    <p><Link className="underline" href="/connections">Your connections</Link> · <Link className="underline" href="/assessment">Add optional answers</Link> · <Link className="underline" href="/profile">Edit your story</Link></p>
  </section>;
}
