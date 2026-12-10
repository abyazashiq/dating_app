import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPage } from "@/components/shell/editorial-page";

export const metadata: Metadata = { title: "How it works" };
export default function HowItWorks() {
  return <EditorialPage eyebrow="Self → Each other → Future" title="Start with a story. Not a swipe." intro="Understanding grows in small, ordinary moments. Common Ground makes space for those moments before asking you to make a big decision.">
    <section className="editorial-section"><h2>First, a little self-discovery.</h2><p>Explore your priorities through everyday choices. Skip a question, say you’re not sure, or come back later. Your private reflection is a starting point you can correct, not a diagnosis or a compatibility verdict.</p></section>
    <section className="editorial-section"><h2>Then, a mutual introduction.</h2><p>Review availability before considering the one-time plan. Discovery is a small, curated set—not an infinite feed. Shared priorities and possible differences offer a reason to talk, not a prediction. Both people must choose to connect.</p></section>
    <section className="editorial-section"><h2>Explore the everyday, together.</h2><p>Optional shared scenarios let each person answer independently before both answers are revealed. Talk about what made you choose. You never need to complete an activity or disclose something personal to keep talking.</p></section>
    <section className="editorial-section"><h2>There’s no finish line to force.</h2><p>Pause discovery, focus on a conversation, or move on. An introduction counts as qualified only after reciprocal participation and independent confirmation from both people. A connection alone does not use a credit.</p></section>
    <Link href="/signup" className="button">Begin your story ↗</Link>
  </EditorialPage>;
}
