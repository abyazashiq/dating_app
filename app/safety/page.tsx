import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/shell/editorial-page";
import { SupportContact } from "@/components/shell/support-contact";

export const metadata: Metadata = { title: "Safety & privacy" };
export default function Safety() {
  return <EditorialPage eyebrow="Consent is the starting point" title="Room to connect. Room to say no." intro="Common Ground is for adults 18+. This evaluation uses fictional accounts, not a live dating network. An adult attestation is not identity or age verification.">
    <section className="editorial-section"><h2>Your story stays yours.</h2><p>Private answers are separate from the profile you choose to publish. Review reflections and decide what to share. Sensitive questions and research participation are optional. Never add real sensitive information to a fictional evaluation account.</p></section>
    <section className="editorial-section"><h2>Mutual means at every step.</h2><p>A connection needs two yeses. Shared activities require consent and independent answers before reveal. You can skip, pause, end a connection, block, or report without being required to explain a private answer.</p></section>
    <section className="editorial-section"><h2>Stay cautious beyond the screen.</h2><p>Do not send money, financial details, identity documents, or intimate images to someone you meet online. If you choose to meet in a future live service, use a public place and tell someone you trust. No compatibility explanation can establish that someone is safe.</p></section>
    <section id="support" className="editorial-section"><h2>Help has limits.</h2><p>This product is not an emergency service. If you are in immediate danger, contact local emergency services. Reporting and moderation are not a promise of round-the-clock monitoring.</p><SupportContact /><p>Read the <Link href="/legal/privacy" className="text-link">privacy notice</Link> for processing and data-rights limits. A real public dating launch still requires operator readiness and legal review.</p></section>
    <Link href="/legal/community" className="button button-secondary">Read community expectations →</Link>
  </EditorialPage>;
}
