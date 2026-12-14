# Schema coordination

Authority: master section 15. Postgres is the only business-state authority.
All integrated migrations have been applied to disposable local PostgreSQL during
smoke checks. Hosted schema provisioning is now observed in `HOSTED_SETUP.md`;
hosted application journeys and actual Auth seed remain unverified.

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
| 202612111201xx | Primary: discovery/connection/credit lifecycle RPC |
| 202612111202xx | Games: late authorized RLS/access |
| 202612111203xx | Primary: chat/notifications access |
| 202612111204xx | Trust: cross-domain lifecycle/privacy integration |
| 202612111205xx | Primary: active-account restrictive RLS and activity |
| 202612111206xx | Media: private bucket/streams |
| 202612111207xx | Primary: audited demo plan version creation |
| 202612111208xx | Media/privacy: durable upload intent and erasure barriers |
| 202612111209xx | Unused allocation: typed assessment reuses existing transactional JSONB storage |
| 202612111210xx | Integrated single research authority, rights-only guard and admin retention |
| 202612111211xx | Integrated outgoing-interest withdrawal and ascending chat cursor |
| 202612111212xx | Integrated pair relations, server-only authorization provenance and revocation fences |
| 202612111213xx | Primary: typed comparators `mutual-v3`, versioned cache/use-time guards |
| 202612111214xx | Primary: own profile preview and opt-in whitelisted public story |
| 202612111215xx | Primary: serialized evaluation allocation and bounded recipient exposure |
| 202612111216xx | Review fixes: `mutual-v4`, shared supply/allocation rule and model-bound media |
| 202612111217xx | Consent revalidation under the deletion/account lock |
| 202612111218xx | Forward-only reviewed game sets and authorization revision vectors |
| 202612111219xx | Narrow active/suspended own-topic withdrawal and restricted history purge |
| 20261211175539 | Explicit anonymous/default function-execution revocation on hosted projects |
| 20261212175333 | Private bilateral arrangements, own save/version/RLS/export/deletion, model `mutual-v5` |
| 20261212181850 | Current UTC relocation-window evaluation, bounded cache expiry, model `mutual-v6` |
| 20261213185431 | Invitation-free email signup, pending-email account state and trusted Auth confirmation activation |
| 20261213190320 | Registration authorization generation `mutual-v7`; older decisions cannot authorize recommendation access |
| 20261214035110 | Single-statement owner-RLS assessment snapshot read, no definer bypass or shared cache |
| 20261214042756 | Eight-area initial-answer readiness, transaction-locked paid optional detail, snapshot entitlement and model `mutual-v8` |

Apply only in dependency order after review. UUID keys, explicit delete policies,
timestamptz, indexes on ownership/FKs, idempotency uniqueness, no negative credits.
Authenticated users cannot directly write role/cohort, orders, payments, or ledger.
Do not expose full profiles or answers in discovery views. Pre-reveal partner answers
must remain unreadable through REST as well as app APIs.

Actual block columns are `blocker_id`/`blocked_id`; assessment state is
`feature_states(user_id,feature_id,state jsonb)`. Registry metadata versions and
question versions are independently immutable. Credit reservation generations
support release followed by explicit bilateral requalification without duplicate
ledger events. Orders snapshot `active_days` as well as paise/credits/plan version.
Matching cache/recommendation snapshots now default to `mutual-v7`; both current
profile versions and model are checked. Older v2/v3/v4 decisions remain
historical and cannot authorize new introductions or recommendation-based media.
This also applies to v5. Calendar decisions expire no later than next UTC midnight.
Official hosted public-schema types are generated in
`../src/core/database.generated.ts`. They are a schema snapshot, not a claim that
all existing domain clients have been converted to generated generics.
