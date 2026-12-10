# Schema coordination

Authority: master section 15. Postgres is the only business-state authority.
No migrations have been applied yet.

| Range | Owner / tables |
|---|---|
| 202612110000xx | Primary: infrastructure, rate_limits, outbox, audit |
| 202612110100xx | Identity: accounts, regions, profiles, preferences, invites, consents |
| 202612110200xx | Assessment/inference: definitions, sessions, responses, evidence, states |
| 202612110400xx | Matching: availability, waitlist, recommendations |
| 202612110500xx | Membership: plans, checkout, credit ledger |
| 202612110600xx | Connections: interests, canonical pairs, confirmations |
| 202612110700xx | Games: sessions, rounds, protected answers |
| 202612110800xx | Chat: messages, notifications, media |
| 202612110900xx | Trust: blocks, reports, moderation, privacy |
| 202612111000xx | Research: suppressed aggregate releases |
| 202612111200xx | Primary: cross-module FK/RPC integration |

Apply only in dependency order after review. UUID keys, explicit delete policies,
timestamptz, indexes on ownership/FKs, idempotency uniqueness, no negative credits.
Authenticated users cannot directly write role/cohort, orders, payments, or ledger.
Do not expose full profiles or answers in discovery views. Pre-reveal partner answers
must remain unreadable through REST as well as app APIs.
