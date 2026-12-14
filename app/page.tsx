import Link from "next/link";
import { PublicShell } from "@/components/shell";

export default function Home() {
  return (
    <PublicShell>
      <section className="landing-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">Intentional dating, at your own pace</p>
          <h1 id="hero-title">Not a perfect match.<br />A place to <em>begin.</em></h1>
          <p className="hero-description">Start with what matters to you. Meet through shared stories, thoughtful questions, and the differences worth understanding.</p>
          <div className="button-row"><Link href="/signup" className="button">Begin your story <span aria-hidden="true">↗</span></Link><Link href="/how-it-works" className="text-link">Take a look first <span aria-hidden="true">→</span></Link></div>
          <p className="small-note">Free initial assessment and recap. Email registration is open.</p>
        </div>
        <div className="story-composition" aria-label="Illustration: two independent perspectives meet on common ground">
          <p className="eyebrow">Two stories. Neither has to disappear.</p>
          <div className="story-card story-card-first"><span className="card-label">One perspective</span><p>“A good Sunday has a little room for the unexpected.”</p><span className="story-line" /><small>Space for spontaneity</small></div>
          <div className="story-card story-card-second"><span className="card-label">Another perspective</span><p>“I like having something to look forward to.”</p><span className="story-line" /><small>Comfort in a plan</small></div>
          <div className="common-ground-note"><span aria-hidden="true">↳</span><p><strong>Common ground</strong><br />What would a good Sunday look like together?</p></div>
          <p className="illustration-caption">Illustrative answers, not member profiles.</p>
        </div>
      </section>
      <section className="journey-section" aria-labelledby="journey-title">
        <div className="section-heading"><p className="eyebrow">Less performing. More understanding.</p><h2 id="journey-title">A story in three parts.</h2><p>No endless feed. No score that pretends to know your future.</p></div>
        <div className="journey-grid">
          <article><span className="chapter-label">Chapter 01 · Self</span><h3>Start with 40 answers.</h3><p>Answer five questions in each of eight life areas, then review your recap. Activate membership to view matches and add optional detail.</p></article>
          <article><span className="chapter-label">Chapter 02 · Each other</span><h3>Make room for theirs.</h3><p>When eligible introductions are available, explore a small set of people. A connection begins only when both say yes.</p></article>
          <article><span className="chapter-label">Chapter 03 · Future</span><h3>See what you could build.</h3><p>Try an optional shared scenario. Answer independently, reveal together, and talk about the why. You set the pace.</p></article>
        </div>
      </section>
      <section className="plan-band" aria-labelledby="plan-title">
        <div><p className="eyebrow">Introductions, not subscriptions</p><h2 id="plan-title">Your attention isn’t<br />our business model.</h2><p>A one-time package. No boosts, no automatic renewal, and no fee to keep an existing conversation going.</p></div>
        <div className="plan-summary"><span className="card-label">Default evaluation plan</span><p className="price">₹599 <span>/ once</span></p><p>Five qualified introductions.<br />Simulated payment. No money charged.</p><Link href="/pricing" className="text-link">Read the delivery & credit terms <span aria-hidden="true">→</span></Link></div>
      </section>
      <section className="closing-section"><p className="eyebrow">Private by intention</p><h2>You decide what becomes<br />part of the conversation.</h2><p>Optional questions stay optional. Shared activities need mutual consent. You can pause, leave, block, or report.</p><Link href="/safety" className="text-link">Read about safety & privacy <span aria-hidden="true">→</span></Link></section>
    </PublicShell>
  );
}
