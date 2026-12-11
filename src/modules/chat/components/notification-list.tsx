"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { clientApi } from "@/src/core/client-api";
import type { Notification } from "../types";
import { useVisiblePolling } from "./use-visible-polling";
export function NotificationList() {
  const router = useRouter();
  const [items, setItems] = useState<Notification[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const polling = useVisiblePolling(async isCurrent => {
    const notifications = await clientApi<Notification[]>("/notifications");
    if (isCurrent()) setItems(notifications);
  });
  async function open(item: Notification) {
    setBusy(item.id); setError("");
    try {
      // Opaque notification targets can be stale after close/block. Re-authorize
      // before navigation; notification ownership alone is not pair permission.
      if (item.entity_id) await clientApi(`/connections/${item.entity_id}`);
      await clientApi(`/notifications/${item.id}/read`, "POST", {});
      await polling.refresh();
      if (item.entity_id) router.push(`/connections/${item.entity_id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
    finally { setBusy(null); }
  }
  async function dismiss(item: Notification) {
    setBusy(item.id); setError("");
    try { await clientApi(`/notifications/${item.id}/read`, "POST", {}); await polling.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
    finally { setBusy(null); }
  }
  return <section className="space-y-4">{(error || polling.error) && <p role="alert">{error || polling.error}</p>}
    <button className="underline min-h-11" disabled={polling.refreshing} onClick={() => void polling.refresh()}>Refresh notifications</button>
    {!items && !polling.error && <p role="status">Loading notifications…</p>}
    {items?.length === 0 && <p>You’re all caught up. We’ll leave updates here, without private details.</p>}
    {items?.map(item => <article className="border rounded-xl p-4" key={item.id}>
      <p>{item.category === "connection" ? "A shared space is ready" : "There’s an update in a shared space"}{!item.read_at ? " · Unread" : ""}</p>
      <button className="underline min-h-11" disabled={busy !== null} onClick={() => open(item)}>Open update</button>
      {!item.read_at && <button className="underline min-h-11 ml-4" disabled={busy !== null} onClick={() => dismiss(item)}>Mark read</button>}
    </article>)}</section>;
}
