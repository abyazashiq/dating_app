import Link from "next/link";
import styles from "@/src/modules/trust/components/panel.module.css";
export default function SafetyPage() {
  const contact = process.env.SUPPORT_EMAIL;
  const validContact = contact && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ? contact : null;
  return <main className={styles.page}>
    <p className={styles.eyebrow}>Common Ground / evaluation safety</p><h1 className={styles.title}>Keep your own way home.</h1>
    <p className={styles.intro}>All evaluation profiles are fictional. Age self-attestation and email confirmation do not verify identity. This project does not offer emergency response or promise 24/7 human moderation.</p>
    <div className={styles.grid}>
      <section className={styles.card}><h2>If you choose to meet someone</h2><p>Meet in a public place. Tell a trusted person your plan. Arrange your own transport. Keep your address and financial details private. Never send money because a match asks. You can leave at any time.</p></section>
      <section className={styles.card}><h2>If something feels wrong</h2><p>Stop the conversation, block or report without needing to persuade the other person. In immediate danger contact local emergency services; in India, call 112. Do not wait for an app moderation response.</p><Link className={styles.button} href="/settings/safety">Block or report</Link></section>
      <section className={styles.card}><h2>Contact & operator</h2>{validContact ? <p>Configured project support: <a className="underline" href={`mailto:${validContact}`}>{validContact}</a>. No response-time guarantee.</p> : <p>A project support contact has not been configured. Use the authenticated report form for evaluation cases. The owner must supply an operator identity and working support channel before live launch; no fictional company or support team is claimed.</p>}</section>
      <section className={styles.card}><h2>Your choices remain yours</h2><p>Decline a game, pause discovery, correct your own profile, withdraw research consent or request deletion. Compatibility is an explanation to explore, never an obligation.</p><Link className={styles.button} href="/settings">Your settings</Link></section>
    </div>
    <nav className={styles.nav}><Link href="/legal/community">Community rules</Link><Link href="/legal/privacy">Privacy</Link><Link href="/legal/terms">Terms</Link></nav>
  </main>;
}
