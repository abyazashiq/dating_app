export const legalNotices = {
  terms: {
    title: "Terms for this evaluation",
    sections: [
      ["Who this is for", "Adults aged 18 or older, admitted by invitation to a fictional evaluation network. Do not enter another person's identity or recruitment records. Adult attestation and email confirmation are not identity verification. Real public dating signups are not enabled."],
      ["What the service does", "Self-reflection, curated introductions and mutually agreed conversation activities. Compatibility explanations are uncertain and correctable, not psychological diagnoses. No promise of love, verified identity, a partner or a relationship within a deadline."],
      ["Payment and limits", "Payment is simulated. No money is charged and no card or UPI details are needed. Members may decline activities, pause, block, report or leave. Conduct violations may result in audited restrictions or suspension. This is not an emergency service."],
      ["Your rights and service readiness", "Settings provide consent controls, an explicitly partial own-data export, and a deletion request with password confirmation. Erasure remains pending until verified cleanup. This project has not been certified legally compliant. Live launch requires operator approval and qualified review of applicable law, moderation, age assurance and consumer protections."],
    ],
  },
  privacy: {
    title: "Your private story stays private",
    sections: [
      ["Purposes and information", "Authentication and account eligibility use account information and a private date of birth. Your chosen profile, preferences, questionnaire answers and correctable derived reflections support self-discovery and introductions. Conversation and activity state support consenting participants. Reports contain only the notes and selected evidence you submit."],
      ["Who can see what", "Participants see only permitted shared information. Authorized moderators see scoped reported evidence, not an unrestricted questionnaire browser. Hosting and Supabase provide application, database, authentication and storage processing as configured by the operator. No recruitment-data reuse, ad targeting or sale of individual sensitive profiles or intimate conversations."],
      ["Consent and control", "Research is a separate purpose, off by default. It can be withdrawn at any time without service penalty. Optional sensitive topics require separate consent in the relevant chapter. Correct your profile through its controls. Exports exclude partner private information and currently label missing domain sections rather than claim completeness."],
      ["Deletion and retention", "Password-confirmed deletion hides the account and denies application access immediately. Domain data, media, entitlements and sessions must be cleaned up and verified before the scoped server-only Auth deletion can complete. The current implementation leaves unmet cleanup integrations visibly pending. Shared safety evidence may require narrowly justified retention with redaction; no indefinite blanket retention is authorized. The proposed cleanup target is within 30 days, not an observed guarantee. Operational/security logs should be minimized and expire after 30 days unless a justified exception applies; operator configuration must be verified before live launch. Provider backups follow provider schedules; instant backup erasure is not promised."],
      ["Evaluation boundary", "No live international rollout or real dating population is enabled. Before launch, review India's notified DPDP commencement, consumer and intermediary obligations, and any applicable GDPR special-category requirements with qualified counsel. This notice is not a compliance certification."],
    ],
  },
  community: {
    title: "Respect is not optional",
    sections: [
      ["Consent comes first", "No harassment, threats, coercion, stalking, hate, exploitation or non-consensual intimate content. A conversation, activity or relationship can be declined without justification. Respect boundaries and never pressure someone to disclose a sensitive answer."],
      ["Be honest and protect others", "No scams, impersonation, solicitation, financial pressure or use by minors. Evaluation identities must remain clearly fictional. Do not post another person's private information or import recruitment data."],
      ["Block and report", "A block denies pair access through the trust gate. Reporting without blocking is available; submit only the minimum relevant notes or evidence. Authorized staff can record warnings, restrictions, suspension, restoration or dismissal with an audit reason. Human response time is not guaranteed."],
    ],
  },
  refund: {
    title: "Demo payments & introduction credits",
    sections: [
      ["No money changes hands", "This release uses simulated checkout only. It is not a real payment gateway. There is no monetary charge to refund, no recurring subscription and no payment credentials to enter."],
      ["Credits and consent", "An introduction reserves credits only with mutual agreement. Qualification and any consumption are governed by the disclosed plan and transactional connection lifecycle, not simply a message or game result. Existing conversations do not become paid chat when credits run out."],
      ["Pauses and safety", "Blocking, reporting, expiry and early closure must preserve applicable unconsumed credits through the lifecycle integration. A report is not a guarantee of automatic replacement. Reservation-release integration is tracked separately; this notice does not claim an unobserved refund or credit release."],
    ],
  },
  research: {
    title: "Research, only by choice",
    sections: [
      ["Separate and optional", "The aggregate-research purpose, version 2026-12-11, is off by default. Opt in or withdraw in settings at any time, without changing dating-service eligibility. Example research explores broad practical preferences such as willingness to relocate. No raw chats, photos, private notes, contact information or sensitive identity segments are research products."],
      ["What the demonstration contains", "The staff dashboard uses an isolated set of 120 authored fictional response fixtures. Fixture consent is explicitly marked synthetic. It does not include app-member answers and does not imply real research participation or business success. Your consent record is stored separately and is not used to pull your information into this demonstration."],
      ["Suppression and release limits", "Only one approved binary relocation partition is released, at most once every 24 hours. Both each group and its complement must have at least 30 consenting fixtures; otherwise its count is suppressed. No arbitrary filters, cross-tabs, overlapping segmented reports or individual-row downloads. Suppression alone is not proof of anonymity. External commercial reports are not enabled; expert review and stronger protection, including consideration of differential privacy, are required first."],
      ["Withdrawal", "Withdrawal excludes contributions from future processing. Genuinely anonymous already-released aggregates cannot be linked back for individual removal. The isolated synthetic demonstration has no app-member contributions to remove. No individual profiles are sold and there is no recruitment or political targeting."],
    ],
  },
} as const;
export type LegalNoticeKey = keyof typeof legalNotices;
