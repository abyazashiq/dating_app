"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clientApi } from "@/src/core/client-api";
import type { Order } from "../types";

export function CheckoutView({ id, success = false }: { id: string; success?: boolean }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { clientApi<Order>(`/checkout/${id}`).then(setOrder).catch(e => setError(e.message)); }, [id]);
  async function act(action: "pay" | "cancel") {
    setBusy(true); setError("");
    try {
      await clientApi(`/checkout/${id}/${action}`, "POST", { requestKey: crypto.randomUUID() });
      if (action === "pay") router.push(`/checkout/${id}/success`);
      else setOrder(await clientApi<Order>(`/checkout/${id}`));
    } catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }
  return <section className="space-y-5">
    {error && <p role="alert">{error}</p>}
    {!order && !error && <p role="status">Loading your order…</p>}
    {order && <>
      <p className="break-all text-xs text-muted-foreground">Order {order.id}</p><p className="text-xl">₹{order.amount_paise / 100} · {order.credits} qualified introductions</p>
      <p>Status: {order.status}</p>
      {order.status === "pending" && !success && <><p className="text-sm text-muted-foreground">No money is charged. No payment details are needed.</p><div className="flex flex-wrap gap-3">
        <button className="border rounded-xl px-5 py-3" disabled={busy} onClick={() => act("pay")}>{busy ? "Activating…" : "Activate membership"}</button>
        <button className="border rounded-xl px-5 py-3" disabled={busy} onClick={() => act("cancel")}>Cancel order</button>
      </div></>}
      {order.status === "succeeded" && <><p>Your membership activation is recorded. Your introduction credits have been added.</p><p className="text-sm text-muted-foreground">No money was charged. Reloading this receipt does not add credits again.</p><Link href="/discover" className="underline">Explore your introductions</Link></>}
      {success && order.status !== "succeeded" && <p>Membership activation has not been confirmed. Check the order status before trying again.</p>}
    </>}
  </section>;
}
