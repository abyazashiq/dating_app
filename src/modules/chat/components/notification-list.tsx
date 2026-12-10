"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { clientApi } from "@/src/core/client-api";
import type { Notification } from "../types";
export function NotificationList() {
  const router = useRouter();
  const [items, setItems] = useState<Notification[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { clientApi<Notification[]>("/notifications").then(setItems).catch(e => setError(e.message)); }, []);
  async function open(item: Notification) {
    try {
      await clientApi(`/notifications/${item.id}/read`, "POST", {});
      if (item.entity_id) router.push(`/connections/${item.entity_id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
  }
  return <section className="space-y-4">{error && <p role="alert">{error}</p>}
    {!items && !error && <p role="status">Loading notifications…</p>}
    {items?.length === 0 && <p>You’re all caught up. We’ll leave updates here, without private details.</p>}
    {items?.map(item => <article className="border rounded-xl p-4" key={item.id}>
      <p>{item.category === "connection" ? "A shared space is ready" : "There’s an update in a shared space"}{!item.read_at ? " · Unread" : ""}</p>
      <button className="underline min-h-11" onClick={() => open(item)}>Open update</button>
    </article>)}</section>;
}
