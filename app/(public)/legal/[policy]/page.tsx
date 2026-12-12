import Link from "next/link";
import { notFound } from "next/navigation";
import { legalNotices, type LegalNoticeKey } from "@/src/modules/trust/legal";
import styles from "@/src/modules/trust/components/panel.module.css";
import { SupportContact } from "@/components/shell/support-contact";
export function generateStaticParams() {
  return Object.keys(legalNotices).map(policy => ({ policy }));
}
export default async function LegalPage({ params }: { params: Promise<{ policy: string }> }) {
  const { policy } = await params;
  if (!Object.hasOwn(legalNotices, policy)) notFound();
  const notice = legalNotices[policy as LegalNoticeKey];
  return <main className={styles.page}>
    <p className={styles.eyebrow}>Evaluation project / notice 11 December 2026</p><h1 className={styles.title}>{notice.title}</h1>
    <p className={styles.intro}>Invite-only, fictional accounts, simulated payment. This is an evaluation project, not a real public dating launch or a legal-compliance certification.</p>
    <nav className={styles.nav} aria-label="Legal notices">{Object.keys(legalNotices).map(key => <Link key={key} href={`/legal/${key}`} aria-current={key === policy ? "page" : undefined}>{key}</Link>)}<Link href="/safety">Safety & contact</Link></nav>
    <div className={styles.grid}>{notice.sections.map(([title, text]) => <section className={styles.card} key={title}><h2>{title}</h2><p>{text}</p></section>)}</div>
    <section id="support" className={styles.card}><h2>Support and privacy contact</h2><SupportContact /></section>
    <nav className={styles.nav}><a href="https://www.meity.gov.in/data-protection-framework">Official MeitY framework</a><a href="https://eur-lex.europa.eu/eli/reg/2016/679/oj">Official GDPR text</a><Link href="/settings">Privacy controls</Link></nav>
  </main>;
}
