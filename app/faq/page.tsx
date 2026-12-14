import type { Metadata } from "next";
import { EditorialPage } from "@/components/shell/editorial-page";

export const metadata: Metadata = { title: "Questions" };
const questions = [
  ["Is this a real dating network?", "This release contains fictional evaluation profiles, not genuine romantic opportunities. Email registration is open to adults without an invitation."],
  ["What can I do before activating membership?", "Complete the free initial assessment: five answered questions in each of eight life areas, then review your recap. Membership unlocks matches and optional further questions. The default plan is ₹599 for five qualified introductions, using simulated payment only; no money is charged."],
  ["What if there aren’t enough eligible people?", "Insufficient supply leads to a waiting experience, not checkout. An availability estimate is not romantic interest and never guarantees a connection."],
  ["Does a compatibility explanation predict success?", "No. It describes shared priorities and topics to explore using information people have chosen to share. It is not a psychological diagnosis, safety assessment, or prediction of a relationship."],
  ["Must I finish every question or activity?", "No. Matching starts after the initial 40 answers and review of your matching essentials, subject to availability and membership. Skips do not count toward those 40 answers. Further questions are optional for activated members. A game is never required to continue an existing conversation."],
  ["Can I keep talking after my credits run out?", "Yes. Existing conversations remain free. Credits govern new qualified introductions, not ordinary ongoing chat. Another package is never purchased automatically."],
  ["Can I install the app?", "In a supported browser, an install option appears when available. On iPhone or iPad, open in Safari and use Share → Add to Home Screen. Installation is optional; the browser experience still works. Member content and personal answers are not available offline."],
  ["Are accounts identity verified?", "No identity-verification claim is made. Email confirmation and an adult attestation do not verify a person's identity or age."],
] as const;
export default function Faq() {
  return <EditorialPage eyebrow="A few things worth knowing" title="Good questions." intro="Straight answers about the evaluation, the one-time plan, and what you control."><div className="faq-list">{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></EditorialPage>;
}
