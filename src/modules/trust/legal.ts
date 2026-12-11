export const legalNotices = {
  terms: {
    title: "Terms for this evaluation",
    sections: [
      ["Who this is for", "Adults aged 18 or older, admitted by invitation to a fictional evaluation network. Do not enter another person's identity or recruitment records. Adult attestation and email confirmation are not identity verification. Real public dating signups are not enabled."],
      ["What the service does", "Self-reflection, curated introductions and mutually agreed conversation activities. Compatibility explanations are uncertain and correctable, not psychological diagnoses. No promise of love, verified identity, a partner or a relationship within a deadline."],
      ["Payment and limits", "Payment is simulated. No money is charged and no card or UPI details are needed. Members may decline activities, pause, block, report or leave. Conduct violations may result in audited restrictions or suspension. This is not an emergency service."],
      ["Your rights and service readiness", "Settings provide consent controls, an authenticated own-data export with partner-data redactions, and password-confirmed deletion. Erasure is shown complete only after database cleanup, stored objects, sessions and Auth removal are verified; failed dependencies remain retryable. This project has not been certified legally compliant. Live launch requires operator approval and qualified review of applicable law, moderation, age assurance and consumer protections."],
    ],
  },
  privacy: {
    title: "Your private story stays private",
    sections: [
      ["Purposes and information", "Authentication and account eligibility use account information and a private date of birth. Your chosen profile, preferences, questionnaire answers and correctable derived reflections support self-discovery and introductions. Conversation and activity state support consenting participants. Reports contain only the notes and selected evidence you submit."],
      ["Who can see what", "Participants see only permitted shared information. Authorized moderators see scoped reported evidence, not an unrestricted questionnaire browser. Hosting and Supabase provide application, database, authentication and storage processing as configured by the operator. No recruitment-data reuse, ad targeting or sale of individual sensitive profiles or intimate conversations."],
      ["Consent and control", "Research is a separate purpose, off by default. It can be withdrawn without service penalty. Optional sensitive topics require separate consent in the relevant chapter. Correct your profile through its controls. Own exports include assessment, inference, consent, membership, credit, authored activity and privacy records. Partner messages, private answers, candidate scores and relational identifiers are omitted. Own authored conversation text is normalized and known member names, UUIDs, email and phone-like text are redacted; this is not proof of anonymity."],
      ["Deletion and retention", "Password-confirmed deletion hides the account, closes introductions, releases unconsumed reservations and stops delivery clocks before cleanup. Known domain data and stored objects are erased; affected shared conversations and activities are deleted with their connection. Safety identifying prose and subject links are removed during erasure. Administrators can run bounded retention batches: completed data-request receipts and application audit events after 30 days; resolved safety cases after 90 days unless an active restriction requires the case. Pending deletion jobs are never automatically discarded. Operators must review them daily and escalate unresolved cleanup before the proposed 30-day target; this is not an observed service guarantee. There is no automatic scheduler. Provider logs and backups require separate operator management; instant backup erasure is not promised."],
      ["Rights during restrictions", "The standalone /privacy-rights page remains available to signed-in suspended or restricted members for their own export, research withdrawal, deletion and request status. It does not restore dating access. After deletion starts, sessions are revoked and stale tokens cannot read private data; retain your request ID and contact the operator for follow-up."],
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
      ["Pauses and safety", "Blocking and safety restrictions close affected connections and release applicable unconsumed reservations in the database transaction. Pause or focus stops the active membership delivery clock; clearing focus alone does not resume it. Reporting alone does not block or automatically replace credits. An authorized moderator can separately restore an adjudicated consumed credit with a reason and audit record; membership expiry rules still apply to spending it. No monetary refund is involved in this demo."],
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
