import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/shell/editorial-page";

export const metadata: Metadata = { title: "How it works" };
export default function HowItWorks() {
  return <EditorialPage eyebrow="Self → Each other → Future" title="Start with a story. Not a swipe." intro="Understanding grows in small, ordinary moments. Common Ground makes space for those moments before asking you to make a big decision.">
    <section className="editorial-section"><h2>First, 40 answers and your recap.</h2><p>Answer five questions in each of eight life areas. Your progress saves as you go, so you can leave and return. Skips do not count toward the five answers. Once all eight areas are covered, review your recap and matching essentials.</p></section>
    <section className="editorial-section"><h2>Membership opens matching and optional depth.</h2><p>After checking availability, activate membership to view matches. You can also answer more questions to refine your profile, then request a fresh set of recommendations from your latest answers.</p></section>
    <section className="editorial-section"><h2>Then, a mutual introduction.</h2><p>Review availability before considering the one-time plan. Discovery is a small, curated set—not an infinite feed. Shared priorities and possible differences offer a reason to talk, not a prediction. Both people must choose to connect.</p></section>
    <section className="editorial-section"><h2>Explore the everyday, together.</h2><p>Optional shared scenarios let each person answer independently before both answers are revealed. Talk about what made you choose. You never need to complete an activity or disclose something personal to keep talking.</p></section>
    <section className="editorial-section"><h2>There’s no finish line to force.</h2><p>Pause discovery, focus on a conversation, or move on. An introduction counts as qualified only after reciprocal participation and independent confirmation from both people. A connection alone does not use a credit.</p></section>
    <Link href="/signup" className="button">Begin your story ↗</Link>
  </EditorialPage>;
}
