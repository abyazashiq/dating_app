"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clientApi } from "@/src/core/client-api";
import type { Plan, Balance, Order } from "../types";

export function MembershipView() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { Promise.all([
    clientApi<Plan[]>("/membership/plans"), clientApi<Balance>("/membership/me"),
  ]).then(([p, b]) => { setPlans(p); setBalance(b); }).catch(e => setError(e.message)); }, []);
  async function choose(plan: Plan) {
    setBusy(true); setError("");
    try {
      const order = await clientApi<Order>("/checkout/orders", "POST", { planId: plan.id, requestKey: crypto.randomUUID() });
      router.push(`/checkout/${order.id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Try again."); setBusy(false); }
  }
  async function reconcile() {
    setBusy(true); setError("");
    try {
      await clientApi("/membership/reconcile", "POST", {});
      setBalance(await clientApi<Balance>("/membership/me"));
    } catch (e) { setError(e instanceof Error ? e.message : "Try again."); }
    setBusy(false);
  }
  return <section className="space-y-6">
    <p>One package. No subscription. No paid visibility.</p>
    <p className="text-sm text-muted-foreground">No money is charged for activation. No payment details are needed.</p>
    {balance && <p>{balance.available} available · {balance.reserved} reserved · {balance.consumed} qualified introductions</p>}
    <button className="underline min-h-11" disabled={busy} onClick={reconcile}>Refresh credit protections</button>
    <p>Unqualified reservations are released after seven days without reciprocal progress; a continuing conversation may extend once. Existing chat stays open.</p>
    {error && <p role="alert">{error} <Link href="/availability" className="underline">Check availability</Link></p>}
    {!plans.length && !error && <p role="status">Loading membership…</p>}
    {plans.map(plan => <article key={plan.id} className="rounded-2xl border p-6 space-y-4">
      <h2 className="text-2xl">{plan.name}</h2>
      <p className="text-3xl">₹{plan.amount_paise / 100} <span className="text-base">once</span></p>
      <p>{plan.credits} qualified introductions over {plan.active_days} active days. Pausing stops the clock.</p>
      <p>Only independent confirmation from both people uses a credit. Ordinary conversation remains free. Availability is checked before checkout; an estimate is not interest or a guarantee.</p>
      <button className="rounded-xl border px-5 py-3" disabled={busy} onClick={() => choose(plan)}>{busy ? "Checking eligibility…" : "Check eligibility & continue"}</button>
    </article>)}
    <Link href="/legal/refund" className="underline">Read credit and replacement terms</Link>
  </section>;
}
