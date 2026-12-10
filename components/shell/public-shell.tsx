import Link from "next/link";
import type { ReactNode } from "react";
import { brand } from "@/src/core/brand";
import { BrandMark } from "./brand-mark";
import { InstallPrompt } from "./install-prompt";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="public-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="evaluation-notice">{brand.notice}</div>
      <header className="public-header content-width">
        <Link className="wordmark" href="/" aria-label={`${brand.name} home`}><BrandMark />{brand.name}</Link>
        <nav aria-label="Public navigation">
          <Link href="/how-it-works">How it works</Link>
          <Link href="/pricing">The one-time plan</Link>
          <Link href="/safety">Safety</Link>
          <Link className="button button-small button-secondary" href="/login">Log in <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>
      <main id="main-content" className="content-width">{children}</main>
      <footer className="public-footer content-width">
        <div><Link className="wordmark" href="/"><BrandMark />{brand.name}</Link><p>A little more understanding. A little less guessing.</p><InstallPrompt /></div>
        <nav aria-label="Footer navigation">
          <Link href="/faq">Questions</Link><Link href="/legal/privacy">Privacy</Link>
          <Link href="/legal/terms">Terms</Link><Link href="/legal/community">Community</Link>
          <Link href="/legal/refund">Credits & refunds</Link>
        </nav>
        <p className="footer-note">An invite-gated product evaluation for adults 18+. Accounts in this environment are fictional. No relationship or availability is promised.</p>
      </footer>
    </div>
  );
}
