import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/shell/editorial-page";

export const metadata: Metadata = { title: "The one-time plan" };
export default function Pricing() {
  return <EditorialPage eyebrow="No subscriptions. No boosts." title="Pay for introductions. Not attention." intro="Email registration is open. The current community contains fictional evaluation profiles, and payments remain simulated. No payment details or real money are collected.">
    <section className="editorial-section"><h2>Start with a free assessment and recap.</h2><p>Answer five questions in each of eight life areas—40 answers total—then review your recap. Membership unlocks matches and optional additional questions. If eligible regional supply is insufficient, the next step is waiting—not checkout.</p></section>
    <section className="editorial-section"><h2>₹599 once. Five qualified introductions.</h2><p>This is the default evaluation plan. Your membership and checkout show the authoritative plan version, price, eligibility, and delivery terms before you confirm a demo payment.</p><p>The proposed delivery window is 90 active days; pauses stop the clock. There is no automatic renewal, paid visibility, or guarantee of a relationship.</p></section>
    <section className="editorial-section"><h2>What counts as an introduction?</h2><p>A mutual connection reserves a credit. It is consumed only after reciprocal participation and independent confirmation from both people. An activity, a personal disclosure, or agreement on values is not required.</p><p>Nonresponse, an early exit, or a report can release an unconsumed reservation under the applicable terms. Existing conversations remain free when credits run out. See the <Link className="text-link" href="/legal/refund">credits and simulated refund policy</Link>.</p></section>
    <Link className="button" href="/signup">Begin with self-discovery ↗</Link>
  </EditorialPage>;
}
