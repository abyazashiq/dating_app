d# OPEN CODE MASTER BUILD SPECIFICATION — Intentional Dating PWA

**Revision:** 1.1 (final — simulated payment confirmed) | **Date:** 11 December 2026 | **Status:** Implementation mandate for the eLitmus assignment

**Working product name:** Common Ground (placeholder, not a trademark-clearance claim). Keep branding in one configuration file so the founder can rename it without modifying domain code.

**Audience:** OpenCode primary build agent and parallel implementation subagents. This file is the controlling product and engineering specification. It is not a pitch deck, mockup, or a request for a plan instead of code.

## 0. Execute this specification

> Build the complete working, installable, mobile-first web application described here. Begin by reading this entire file and splitting it into executable module specifications. Scaffold the shared contracts, then delegate independent implementations to parallel subagents. Integrate them, apply versioned migrations, seed a synthetic evaluation community, and deploy directly to a live HTTPS production URL using the owner's authorized accounts. Finish with the repository URL, application URL, evaluation account instructions and a completed feature checklist. Do not stop after generating plans or UI mockups. Do not spend time creating a separate staging environment, elaborate automated test suite, or speculative infrastructure. Perform the minimal build, authorization and end-to-end smoke checks required to avoid shipping a broken or unsafe application. The only intentionally simulated functionality is payment processing; evaluation profiles are explicitly fictional seed data, not fake claims about real members.

**Important:** this document cannot itself deploy code, grant cloud permissions, create a GitHub repository, or obtain credentials. The agent must use authorized tooling, ask the owner only when an essential credential/action is unavailable, and distinguish completed deployment from instructions. Never invent a live URL, claim a successful deployment without observing it, spend money, or enable a real payment gateway.

### 0.1 Read order and priority

- P0 = mandatory for the submitted working app. Every P0 feature must function with real persisted state. P1 = useful enhancement only after P0 is complete. P2 = explicit future commercialization/scale boundary, not part of the evaluation build. Do not replace a P0 feature with a P2 roadmap.
- When implementation choices are unclear, preserve user autonomy, safety, accuracy of explanations, and the founder's intent. The product's differentiator is the combination of upfront outcome-oriented membership, adaptive multidimensional compatibility, hybrid discovery and pair-specific WHY activities.
- Prices, thresholds, time limits, weights, question counts and the working name are configurable engineering/product defaults, not scientific or commercial guarantees. Record any deviation in `docs/DECISIONS.md` with reason and impact.
- Originality: build original question content, scoring rules, membership workflow, pair games and UX. Reuse infrastructure/components with appropriate licenses. Record everything reused, including AI assistance, in `THIRD_PARTY_NOTICES.md` and `README.md`. Do not clone an existing dating product or copy proprietary questions, brand, interface, scoring system, assets or users.

## 1. Product mandate and eLitmus alignment

### 1.1 Brief

The provided assignment asks the founder to own an original dating product end to end: acquisition, revenue, legal implications, working web/PWA implementation, live accessible URL, evaluation logins and a GitHub repository with setup instructions. No specific stack or feature list is imposed, AI development is allowed, and spending money is not expected. A functional product is required; the evaluation is interested in reasoning behind decisions, not a Tinder/Hinge imitation. The submission form URL was not supplied; prepare the submission information but do not fabricate or submit a form.

The hypothetical distribution advantage is a historical eLitmus graduate audience (the brief states over one million candidates from 2020–23 batches). This is not an existing opt-in dating population. Do not import, contact, enrich or profile actual candidates from recruitment data. Separate recruitment and dating identities, permissions, purposes and infrastructure. The product must work without access to eLitmus internal APIs or personal data.

### 1.2 Value proposition

For adults seeking medium- to long-term relationships without treating the first date as a marriage interview. A premium service between attraction-first discovery and marriage-first marketplaces. Not all users of conventional apps seek casual relationships; the product targets a particular unmet preference rather than judging other users.

**Promise:** A dating app designed for you to stop needing a dating app. Help users understand themselves, find mutually plausible introductions, and understand the reasoning behind another person's choices. Do not promise love, relationship success, exact psychological accuracy, a partner within a fixed period, or verified identity when only self-attestation/email confirmation exists.

**Core principles:**

- Free registration, adaptive self-discovery and useful private reflection; membership activation precedes access to the dating network.
- Transparent one-time package for a defined number of qualified introductions, not recurring fees or pay-to-win visibility. No charging for ordinary conversation after introduction.
- Honest local supply estimate before collecting payment. No locked admirers, fake likes, blurred profiles, urgency timers or inflated pool counts.
- Compatibility means mutual acceptance, coexistence, practical feasibility and compatible intentions; not maximizing superficial similarity.
- Preferences, importance, flexibility about one's own stance, partner acceptance and uncertainty are distinct. Explicit non-negotiables outrank scores. No forced compromise.
- Short branching moments, story cards and multiple-choice choices build a sparse, evolving, multidimensional profile. No rigid personality labels or hidden sensitive classifications.
- Hybrid discovery: a small algorithmically ranked set with user choice and mutual consent; no infinite swiping or popularity ranking.
- Pair-specific games: shared decisions, reveal, WHY, curiosity, natural conversation. No agreement points, winners or punishment for declining.
- Successful departure is a positive outcome, but inactivity alone is not evidence of success.
- Private-by-default information, research opt-in and safe aggregate insights only. Never sell individual profiles or intimate conversations. No recruitment or political targeting.

### 1.3 Key journeys (P0)

A. New user visits landing -> creates account / authenticates -> adult eligibility and consent -> essentials -> initial discovery chapter -> private reflection + correction -> recommended optional chapters -> preliminary readiness and regional availability -> membership package -> simulated checkout -> actual persisted entitlement -> curated discovery.

B. Paid member opens recommended cards -> views allowed profile and compatibility reasons -> expresses interest or passes -> second member independently consents -> transactional mutual connection and reserved introduction credits -> private shared space -> game invite -> both independently answer -> simultaneous reveal -> WHY conversation -> chat -> qualified introduction confirmation -> focus mode or move on.

C. User with insufficient supply receives waiting-list experience, no checkout. User with incomplete profile sees what is missing, no pressure to reveal optional sensitive topics. Member who pauses, reports or exits retains applicable credit protection. Members who exhaust credits keep existing conversations and can purchase another package only if eligible (never auto-renew).

D. Moderator logs in -> reviews reports -> takes audited action. User requests export/deletion or withdraws research consent. Aggregate-only research dashboard uses isolated synthetic research cohort for evaluator demonstration, never implies sale or real research participation.

E. Evaluator uses two independent browser sessions with supplied synthetic accounts, sees both sides of the same real conversation/game and changes database state. Reloading and switching devices preserves progress. A third account exercises signup, no-supply waitlist and checkout.

## 2. Verified open-source foundation and reuse policy

The following resources were researched against public documentation on 11 December 2026. Recheck installed versions and exact licenses during scaffolding. Use maintained primitives, not a prebuilt dating app.

| Resource / reference | Use | License / decision |
|---|---|---|
| [Supabase official Next.js quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs) and [Next.js repository](https://github.com/vercel/next.js) | `npx create-next-app@latest common-ground -e with-supabase`: auth cookies, TypeScript, Tailwind, client/server SDK setup | Next.js MIT; verify example and dependencies at resolved revision. Adopt as base. |
| [shadcn/ui](https://github.com/shadcn-ui/ui), [docs](https://ui.shadcn.com/docs) | buttons, cards, dialogs, sheets, tabs, form and input primitives; copied source is editable | MIT; adopt, restyle with project tokens. No need to copy dashboard product templates. |
| [Supabase platform source](https://github.com/supabase/supabase), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Realtime authorization](https://supabase.com/docs/guides/realtime/authorization) | Auth, Postgres, private file storage, durable events, realtime | platform repository Apache-2.0; verify SDK licenses independently. Hosted service terms separate. |
| [Supabase Realtime Chat example](https://supabase.com/library/docs/nextjs/realtime-chat) | chat layout, subscription hook patterns; optional `npx shadcn@latest add @supabase/realtime-chat-nextjs` | Confirm exact registry item/repository license before copying; do not assume older Supabase UI MIT license applies to all registry items. Adopt architecture only if license unclear. Replace room-based broadcast-only storage/authorization with our private persisted connection messages. |
| [SurveyJS Form Library](https://github.com/surveyjs/survey-library) | reference for declarative question schema, branch logic, forms | MIT Form Library; visual Creator is separately licensed. Reference only: custom React story-card renderer better fits the multi-feature evidence graph. Do not use a paid form builder. |
| [dnd-kit](https://github.com/clauderic/dnd-kit) | optional accessible ranking/reordering interaction | MIT. P1 if needed; P0 can use move up/down buttons or rank taps without extra dependency. |
| [Next.js PWA guide](https://nextjs.org/docs/app/guides/progressive-web-apps) | manifest, service worker and install UX | adopt native minimal service worker; no need for heavy offline framework. |
| [Serwist](https://github.com/serwist/serwist) | optional later asset precaching | MIT. Avoid default authenticated-page caches and webpack/bundler complexity for P0. |
| [OpenCode agents](https://opencode.ai/docs/agents/) and [instructions](https://opencode.ai/docs/instructions/) | agent orchestration and project rules | Use documented installed-version capabilities. |
| [OpenNext Cloudflare adapter](https://opennext.js.org/cloudflare/get-started) and [Cloudflare Next.js guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) | optional alternate live host | check compatibility and provider terms. Current Cloudflare guide also mentions beta vinext; avoid switching toolchains merely for novelty. |

Additional small packages: `zod` (shared runtime schema validation), `lucide-react` (icons), optional `clsx`/`tailwind-merge` through shadcn, official Supabase SDK. Use native CSS transitions, browser `Intl`, standard Web APIs first. Check licenses at lockfile resolution, pin versions and commit one lockfile. Do not use proprietary assessment items (Gottman/PREPARE/ENRICH), copied questionnaire banks, celebrity portraits, stock photos without rights or a complete dating clone. Use original vector/abstract demo avatars, with fictional profiles clearly labelled. Never scrape actual people.

**Third-party register columns:** component, source URL, exact revision/version, license, files reused, modification, required attribution, reviewer. Generate `THIRD_PARTY_NOTICES.md`, retain required copyright notices, distinguish original work and dependencies. If a source/license is inaccessible, implement the relevant generic behavior independently.

## 3. Architecture and technology decisions

### 3.1 Stack (P0)

- Next.js App Router, current mutually compatible stable Next.js/React/TypeScript versions from official starter; strict TypeScript, Node LTS supported by host. Pin via package.json, lockfile and `.nvmrc`/engines. Avoid experimental packages unless mandatory for host support.
- Tailwind CSS and shadcn component primitives; native CSS variables. Responsive installable PWA, not a native mobile application. No runtime LLM, paid API, maps/geocoding vendor or payment SDK required.
- Supabase managed Postgres + Auth + Storage + Realtime. Postgres is the single source of truth. SQL migrations under version control. Use Postgres transactions/RPC for cross-row invariants. Use server-only functions for sensitive services and service-role key only in narrowly scoped privileged code after explicit caller authorization. Browser uses publishable key and user session; all directly reachable tables have least-privilege RLS/privileges.
- Modular monolith, not microservices. Separate domain logic from framework transport and rendering. Server components for read-heavy shell, client components for interactions, authenticated route handlers for application mutations. Stable DTOs validated by Zod. Browser can subscribe to narrowly authorized realtime notifications, fetch authoritative results via API. No global presence or public channels.
- No Redis, Kubernetes, expensive ML model, separate search cluster, WebSocket server, paid SMTP or job system required in P0. Use indexed SQL, deterministic scoring, durable outbox and bounded batches. Supabase scheduled job if supported; safe lazy reconciliation otherwise. Docker/standard Node fallback for future portability.

### 3.2 Logical flow

```mermaid
flowchart TD
  U[Browser / installed PWA] --> A[Next.js app and authenticated API]
  A --> G[Auth / authorization / validation]
  G --> Q[Assessment and profile evidence]
  G --> M[Availability and matching]
  G --> B[Membership and credit ledger]
  G --> C[Connections, games and messages]
  G --> T[Trust, settings and moderation]
  Q --> P[(Supabase Postgres)]
  M --> P
  B --> P
  C --> P
  T --> P
  T --> S[Private storage]
  P --> R[Authorized realtime notifications]
  R --> U
  P --> J[Scoped jobs and aggregate analytics]
  J --> Z[Suppressed aggregate reports]
```

Rules: routes call domain services; domain math is pure TypeScript where possible; repositories own DB calls; no UI component performs privileged operations. SQL owns concurrency invariants. A domain imports another only via its public interface or contracts; no deep cross-module imports. Invalidation and lifecycle side effects use transactional outbox entries; no circular imports. Store immutable versions of question definitions and algorithms used for decisions.

### 3.3 Repository structure / ownership

```text
AGENTS.md                       # root instructions owned by primary
OPEN_CODE_DATING_APP_MASTER_SPEC.md
README.md
THIRD_PARTY_NOTICES.md
.env.example
package.json / package-lock.json
next.config.* / tsconfig.json / eslint.config.*
app/
  (public)/                     # marketing, how it works, legal, FAQ
  (auth)/                       # login, signup, recovery, verify
  (member)/                     # protected layout, route groups below
    onboarding/ assessment/ profile/ reflection/
    availability/ membership/ checkout/
    discover/ connections/ settings/ notifications/
  admin/                        # admin pages, separate role guard
  api/v1/                       # domain-owned route subtrees
  auth/callback/                # starter auth callback
  manifest.ts / layout.tsx / globals.css
components/
  ui/                           # shared primitives, primary/UI agent
  shell/                        # navigation, error/empty/loading components
src/
  contracts/                    # versioned shared DTOs, enums, validators
  core/                         # auth guards, db, error, config, ids, time, rate-limit
  modules/
    identity/                   # accounts, profiles, preferences, media
    assessment/                 # feature registry, question graph, response store
    inference/                  # evidence aggregation, reflections, corrections
    matching/                   # eligibility, compatibility, rank, availability
    membership/                 # plans, payments, ledger, reservations
    connections/                # interests, lifecycle, conversation eligibility
    games/                      # pair topics, scenario composition, game state
    chat/                       # persisted messages, realtime, notifications
    trust/                      # block, report, moderation, privacy rights
    research/                   # consent, safe aggregated research, metrics
  content/
    features/                   # versioned domain registry JSON/TS
    questions/                  # packs and question metadata
    games/                      # original scenario templates
  design/                       # design tokens, reusable interaction renderers
supabase/
  migrations/                   # coordinated, numbered, additive migrations
  seed.sql                      # non-identity static seed
  functions/                    # only if job execution needs an edge function
scripts/                        # seed auth accounts, content validation, jobs, demo credentials
public/                         # original icons, offline.html, sw.js, synthetic media
  icons/
docs/
  modules/                      # per-agent executable specifications
  progress/                     # per-agent completion reports
  CONTRACTS.md / SCHEMA.md / DECISIONS.md / FEATURE_CHECKLIST.md
  DEPLOYMENT.md / SUBMISSION.md / PRODUCT_RATIONALE.md
```

The primary agent may adjust route groups for actual scaffold conventions, but preserve module responsibility. All module folders include `index.ts` public interface, `types.ts` where local, `service.ts`, `repository.ts` where required, `components/`, `README.md` and server-only import guards. Pure scoring utilities must not import Next.js or the database. Never make secret keys available in `NEXT_PUBLIC_*` variables or browser bundles.

### 3.4 Shared contracts

Primary freezes contracts before delegation. Prefer schema-first Zod inferred TypeScript rather than duplicate DTOs. IDs UUID, timestamps UTC ISO, age derived server-side, prices in integer paise, country ISO code, city registry ID. Enums stable and versioned. All write endpoints return structured envelope and idempotent state where applicable.

```ts
export type AccountMode = 'evaluation' | 'live';
export type DiscoveryState = 'onboarding' | 'waiting' | 'eligible' | 'active' | 'paused' | 'exited' | 'suspended';
export type ConnectionState = 'reserved' | 'qualified' | 'closed' | 'blocked' | 'expired';
export type Visibility = 'private' | 'shareable';
export type EvidenceSource = 'direct' | 'inferred' | 'confirmed' | 'corrected';
export type FeatureKind = 'ordinal' | 'boolean' | 'category' | 'set' | 'range' | 'timeline' | 'conditional';
export type Sensitivity = 'ordinary' | 'personal' | 'restricted';
export type Result<T> = { ok: true; data: T; requestId: string } |
  { ok: false; error: { code: string; message: string; fields?: Record<string,string> }; requestId: string };
// Shared profile and scoring types are further defined in sections 6–8.
```

Standard HTTP: 400 invalid, 401 not authenticated, 403 unauthorized/ineligible, 404 not found (also hide inaccessible resources), 409 state conflict/version mismatch, 429 rate limited, 503 dependency unavailable. Return no stack trace, internal candidate IDs or sensitive scores to a free user. All authenticated responses `Cache-Control: private, no-store`, avoid prefetching private routes where unnecessary. Cursor pagination and bounded response lengths. CSRF/origin checks on cookie-authenticated mutations; never mutate on GET. Server determines acting user, cohort, price, ownership, permissions, and state; never trust body fields for those.

## 4. UI system and PWA (P0)

### 4.1 Design direction

Barebones must still look coherent, approachable and intentional. Mobile-first with desktop layout that is not a stretched phone. Original design, soft editorial aesthetic with readable dark text, warm off-white background, subdued sage/clay accents, square-ish rounded cards (12–18px), accessible borders, clear type hierarchy and calm motion. Use design tokens only: `--background`, `--surface`, `--text`, `--muted`, `--primary`, `--accent`, `--danger`, `--border`, `--radius-*`, `--space-*`, `--font-*`, `--shadow-*`. Support light/dark using tokens; avoid inline arbitrary colours. Use CSS grid for answer cards, icons with labels, consistent spacing. No gender-coded colours, seductive marketing tricks, fake urgency, animated swiping or intrusive notifications.

- Mobile 320–480px: content width, safe areas, bottom nav after activation (Discover, Connections, My Story, Settings). Before activation: Home/Story, Chapters, Membership, Settings; no dead/locked profile browsing. Desktop sidebar and central content, optional context pane in chat. Public top nav separate.
- Semantic HTML; full keyboard operation and focus restoration; labels; contrast target WCAG 2.2 AA; `prefers-reduced-motion`; 44px comfortable touch targets; responsive answer card layout with single-column fallbacks for long text; accessible dialogs; no drag-only/colour-only controls.
- Every route has useful loading, empty, error, offline, permission and success states. Show next step instead of blank screens. No external design asset required. Use original abstract placeholder avatars or photos uploaded voluntarily; do not fetch public real faces for synthetic users.

### 4.2 Screens and interaction details

| Route | Required content / action |
|---|---|
| `/` | Product value, three-stage story (self -> each other -> future), how one-time model works, transparent demo notice, CTA, privacy/terms links. |
| `/how-it-works`, `/faq`, `/pricing`, `/safety`, `/legal/{privacy,terms,community,refund,research}` | Clear actual policies, no fictional corporate credentials; identify operator/configured contact and simulated payment. |
| `/signup`, `/login`, `/forgot-password`, `/verify` | Public email/password registration without an invitation code; require email verification, adult eligibility and required consent before member access; accessible errors; no OAuth dependency; optional OAuth P1. |
| `/onboarding` | 18+ attestation + DOB, terms/privacy consent, explicit relationship intent, display name, broad region, mutual eligibility preferences, photos/avatar choice. Do not show age-verification badge for mere attestation. |
| `/assessment` and `/assessment/[chapter]` | Story intro, next recommended question, square answer cards, adaptive branch, back/edit, skip/not sure, auto-persist, stop/resume, transition after each chapter; no mandatory essay. |
| `/reflection` and `/profile` | Private narrative evidence with neutral wording, why this is inferred, confirm/correct/remove, optional short explanation, feature controls for own position/importance/flexibility/acceptable partner position, visibility management; public preview distinct from private profile. |
| `/availability` | Honest regional active member estimate and confidence, insufficient data/supply/waitlist, refresh, explicit distinction from romantic interest; no identifiable previews. |
| `/membership`, `/checkout/[orderId]`, `/checkout/[orderId]/success` | Price, plan version, delivery terms, credit count, demo pay button, cancel, persisted receipt, no card/UPI fields. |
| `/discover` and `/discover/[recommendationId]` | Paid curated 3–5 cards, photo/name/age/city and self-published profile, mutual compatibility explanation, topics to explore with permitted data, interest/pass, no infinite feed. |
| `/connections`, `/connections/[id]` | Pending invites, active connections, tabs Chat / Activities / Discoveries; end, block/report, focus; ongoing chat free. |
| `/connections/[id]/activities/[gameId]` | Pair-specific activity lobby, invitation consent, independent answer, wait, reveal, optional WHY, follow-up, skip/pause/reopen, end and continue chat. |
| `/settings` | Discovery mode, notification settings, research opt-in, data export/delete, privacy, contact/report, membership/ledger, outcome feedback, logout. |
| `/notifications` | Durable in-app unread list, generic privacy-safe titles, navigation to allowed connection. |
| `/admin` subroutes | Real role-guarded reports, case resolution, member restrictions, plan/config, question version/content overview, safe metrics and aggregate research. No unrestricted browsing of private profiles. |

### 4.3 PWA implementation

Implement `app/manifest.ts` (name/short_name, description, scope `/`, start_url `/`, standalone display, theme/background colors, 192 and 512 PNG icons incl. maskable, original app mark, optional apple-touch icon). Register service worker through client component on secure origin. `public/sw.js`: versioned cache for explicitly allowed public static assets and generic offline page ONLY. Network-only for auth, API, realtime, profile/media, checkout, private pages, navigation to authenticated routes; no authenticated HTML/RSC, JSON, tokens, questionnaire, messages, signed URLs, or photos in Cache Storage/IndexedDB. For offline navigation show neutral offline page; no offline submission of personal answers. Clean obsolete caches at activate; logout clears in-memory state and any app-owned nonessential caches. Prevent caching of SW itself (appropriate `Cache-Control`). Include install CTA when `beforeinstallprompt` exists, instructions for iOS Add to Home Screen, hide unsupported buttons. App still works in browser without install or push. P0 in-app notifications; opt-in Web Push P1, generic payloads only. Do not cache private content merely to claim offline support.

## 5. Identity, consent and onboarding (M01)

### 5.1 State and authorization

- Auth user UUID from Supabase. App `accounts` record has mode/cohort, role (`member`, `moderator`, `admin` from trusted server-managed table), status, created/updated; onboarding status separate from payment, discovery, moderation and connection state. No client may write role, mode, cohort or membership status. Route guard plus resource-level authorization, not UI-only. Evaluate adult age from date of birth server-side, avoid collecting full DOB if coarse age + necessary eligibility proof suffices; P0 stores DOB privately, never public. Only >=18. Unknown/underage denies entry. Email verified is distinct from identity verified. P0 self-attestation + synthetic seed; real-world verification provider and age assurance review P2. Do not market verified humans or government ID verification unless genuinely implemented.
- Public email/password registration and cookie sessions: anyone may create an account using an email address without an invitation. Remove invitation-code requirements from the registration UI, Auth signup hooks/triggers and backend validation; merely hiding the field is not sufficient. Require email verification, server-checked adult eligibility and versioned required consent before member access. Password recovery requires configured email delivery; avoid logging email/password. Use the actual Auth API for signup/login and admin seed. Pre-created confirmed synthetic accounts with randomized passwords remain test fixtures, not a prerequisite for public registration. Never present synthetic members as genuine dating opportunities or count them as real supply. No invitation or blanket fictional-account attestation is required of a person registering their own account. Registration approval does not authorize real payment processing or claim identity verification, legal readiness or moderation staffing. Never share seed passwords in public README or repo.
- Onboarding minimum: display name (not full legal name), private DOB, country/city from curated list, broad location/region radius or acceptable city IDs, explicit relationship intention, mutual age range, self-described gender and whom interested in (optional respectful choices as needed for actual matching), explicit non-negotiables, preferred contact/discovery availability, terms/privacy acceptance. No precise GPS, contact-book scraping, salary verification, employer data or caste ranking. Public fields separately whitelisted (display name, age, broad city, self-authored bio, approved image, interests/selected story statements). Private profile never serialized wholesale.
- Required consent records version, purpose, timestamp and withdrawal where applicable. Research opt-in separate and off by default; sensitive topic packs explicit permission and skip; no matching penalty for refusal to disclose optional topics. Clearly explain private inference use, what is shared with matches, what is never externally shared, and how corrections/deletion work. Do not hide data commercialization in terms. Show human-readable plain-language notices before consent.

### 5.2 First ten minutes

Design targets (not guarantees): 0–1 min philosophy; 1–3 min essentials; 3–8 min 12–18 short interactions with branching; 8–9 min useful private reflection; 9–10 min readiness/availability and chapter suggestions. Additional 25–40 cumulative responses typically provide initial matching coverage; do not treat count alone as readiness or require optional sensitive fields. Mandatory eligibility and essential declared future/relationship constraints must be answered explicitly; a skipped non-negotiable means unknown, not acceptance. Permit `not sure`, `prefer not to answer`, skip on non-essential items. Save after every response; revisit chapter; back changes trigger deterministic recompute and branch invalidation, retaining old response versions privately as appropriate but excluding invalid evidence. No signup fee before honest availability check.

## 6. Full compatibility feature registry (M02 + M03)

The full internal feature space is not a single dense numeric matrix. Use a sparse typed map: `featureId -> FeatureState`. Each macro domain contains dimensions; each dimension contains atomic features. More features do not mean more accurate matching without evidence. No demographics or sensitive identity get a desirability score. Do not infer political affiliation, religion, orientation, disability, health, ethnicity or other sensitive categories from unrelated behavior. If a person chooses to disclose a relevant belief/acceptance topic, store only the explicit information permitted and respect visibility and withdrawal.

### 6.1 Canonical feature catalogue (40 dimensions; 240 candidate feature keys)

Implement all 40 dimensions and six explicitly named keys per row (240 unique registry entries). Prefix every key with the row namespace, e.g. `geo.mobility.country_set`. These keys are the registry baseline, not a requirement for users to answer all. Assign kind, domain, dimensions, semantics, sensitivity, elicitation rules, comparators and cross-feature rules. Some items are descriptive/context only (not scoreable), e.g. consent, verified safety, timeline uncertainty. No inferred category membership, no hierarchy of identities. For each registry entry specify why it matters and whether it is scoreable, gating, contextual or explanation-only. `unknown` is an explicit state. Use original, culturally neutral scenarios and permit corrections.

| Domain / dimension namespace | Six feature suffixes (each separate feature) |
|---|---|
| A1 `rel.intent` | objective, commitment_desire, desired_duration, marriage_openness, companionship_priority, intent_certainty |
| A2 `rel.pace` | meeting_pace, disclosure_pace, exclusivity_timing, milestone_timing, ambiguity_tolerance, relationship_checkins |
| A3 `rel.structure` | preferred_structure, exclusivity_definition, commitment_expectations, boundary_discussion, acceptable_partner_structure, arrangement_certainty |
| A4 `rel.marriage` | marriage_intent, timeline, ceremony_scale, ceremony_meaning, family_involvement, decision_independence |
| A5 `rel.children` | child_intent, child_timing, adoption_openness, caregiving_split, parenting_approach, parenting_certainty |
| B6 `world.politics` | economic_issue_positions, social_issue_positions, civic_participation, discussion_frequency, disagreement_acceptance, issue_importance |
| B7 `world.belief` | self_declared_belief, observance, household_practices, interbelief_acceptance, conversion_expectation, celebration_preferences |
| B8 `world.ethics` | truthfulness_expectation, fairness_norm, accountability, generosity_priority, loyalty_definition, moral_context |
| B9 `world.social` | equality_expectations, decision_power, personal_freedoms, community_duty, diversity_acceptance, public_expression |
| B10 `world.culture` | language_comfort, cultural_attachment, traditions, intercultural_openness, continuity_priority, cultural_exchange |
| B11 `world.home` | country_attachment, hometown_attachment, community_roots, civic_identity_importance, home_visit_need, belonging_flexibility |
| C12 `career.ambition` | advancement_priority, career_identity, income_growth_goal, leadership_interest, entrepreneurship_interest, risk_appetite |
| C13 `career.balance` | weekly_hours_band, overtime_tolerance, weekend_work, travel_frequency, protected_time, schedule_predictability |
| C14 `career.education` | further_study_intent, study_timeline, exam_preparation, career_switch_intent, learning_priority, education_location |
| C15 `geo.mobility` | country_set, city_set, temporary_relocation, permanent_relocation, mobility_frequency, relocation_conditions |
| C16 `geo.distance` | distance_acceptance, max_duration, visit_frequency, travel_budget_band, remote_contact_preference, reunion_plan |
| C17 `career.dual` | dual_career_priority, partner_relocation, career_break_acceptance, support_transition, sacrifice_expectation, decision_process |
| D18 `money.spending` | saving_vs_spending, experience_priority, goods_priority, impulse_tolerance, budget_method, lifestyle_expectation |
| D19 `money.planning` | emergency_buffer_priority, debt_tolerance, investment_risk, future_saving_priority, plan_frequency, uncertainty_tolerance |
| D20 `money.independence` | separate_finances, joint_account_openness, sharing_method, income_gap_acceptance, financial_transparency, autonomy_priority |
| D21 `money.family` | parent_support, sibling_support, joint_family_obligations, parental_aid_acceptance, obligation_boundaries, negotiation_process |
| D22 `home.labour` | chore_split, cleanliness_preference, outsource_openness, caregiving_split, household_planning, decision_authority |
| E23 `interact.communication` | directness, contact_frequency, reply_expectation, difficult_topic_comfort, listening_preference, communication_medium |
| E24 `interact.conflict` | repair_timing, time_to_process, disagreement_style, apology_preference, feedback_response, collaborative_resolution |
| E25 `interact.support` | reassurance_need, listening_vs_solutions, stress_response, vulnerability_comfort, support_availability, help_seeking |
| E26 `interact.autonomy` | alone_time, solo_activities, privacy_expectation, separate_friendships, independent_decisions, shared_time_balance |
| E27 `interact.trust` | device_privacy, jealousy_discussion, disclosure_expectation, friendship_boundaries, trust_building_pace, boundary_enforcement |
| E28 `interact.affection` | verbal_affection, physical_affection_comfort, quality_time, appreciation_style, intimacy_expectations, consent_discussion |
| E29 `interact.growth` | opinion_revision, novelty_openness, feedback_acceptance, priority_revision, learning_together, negotiation_willingness |
| F30 `family.involvement` | visit_frequency, approval_importance, decision_influence, eldercare, extended_family_time, family_boundaries |
| F31 `family.living` | independent_home, parental_cohabitation, multigenerational_home, housing_plan, household_privacy, move_out_timeline |
| F32 `social.energy` | group_size, gathering_frequency, quiet_time, social_recovery, hosting_preference, nightlife_preference |
| F33 `social.friendships` | friendship_maintenance, shared_group_preference, independent_groups, friend_commitments, social_integration, friend_boundaries |
| G34 `life.routine` | sleep_schedule, punctuality, meal_schedule, planning_style, routine_flexibility, weekend_pattern |
| G35 `life.habits` | smoking_preference, alcohol_preference, exercise_routine, dietary_preference, shared_routine, partner_habit_acceptance |
| G36 `life.leisure` | interest_set, entertainment_preference, travel_style, sports_interest, creative_interest, outdoor_interest |
| G37 `life.exploration` | novelty_preference, spontaneity, comfort_with_routine, partner_interest_openness, adventure_level, new_experience_frequency |
| H38 `practical.time` | meeting_availability, study_commitments, work_commitments, relationship_bandwidth, schedule_change, contact_windows |
| H39 `practical.region` | current_city, acceptable_meeting_regions, travel_limit, transport_constraints, accessible_meeting_needs, feasible_schedule_overlap |
| H40 `practical.future` | job_offer_certainty, study_plan_certainty, family_plan_uncertainty, anticipated_obligations, contingency_preference, plan_review_date |

**Feature restrictions:** explicit disclosure only for sensitive beliefs/identity and intimate expectations; restricted topics are optional and private by default, not inferred via scenario proxies. Do not collect diagnoses, exact income, address, detailed sexual history or government ID in P0. Accessibility needs are optional practical accommodation, not a measure of personal worth. Consent is a hard behavioral rule for every user, never a negotiable score. Explicit gender/orientation eligibility fields are separate from scored profile features, only used for mutual stated dating preferences; do not infer them. Avoid caste-based filtering/ranking. Treat the listed political issue features as optional issue-specific positions or acceptance, not ideology labels or a single left-right number.

### 6.2 Feature schema

```ts
interface FeatureDefinition {
  id: string; version: number; domain: string; dimension: string;
  kind: FeatureKind; description: string; sensitivity: Sensitivity;
  role: 'scored' | 'gating' | 'context' | 'explanation';
  elicitation: 'direct_only' | 'direct_or_inference';
  comparatorId: string; options?: string[]; unit?: string;
  allowedMin?: number; allowedMax?: number;
  defaultImportance: number; // [0,1], config, never overrides confirmed user priority
  essential: boolean; consentPurpose?: string; relatedFeatureIds: string[];
}
interface FeatureState {
  featureId: string; version: number; value: unknown | null;
  importance: number | null; // [0,1], unknown distinct from 0
  flexibility: number | null; // own willingness to change, not permission to change them
  acceptablePartner: AcceptanceRule | null; // directed set/range/conditional rule
  certainty: number | null; // user-reported settledness
  evidenceStrength: number; // [0,1], heuristic coverage, NOT probability of truth
  source: EvidenceSource; evidenceIds: string[];
  context: Record<string,unknown>; timeline?: TimeWindow;
  visibility: Visibility; confirmed: boolean; nonNegotiable: boolean;
  updatedAt: string; conflict: boolean;
}
interface TimeWindow { earliest?: string; latest?: string; durationMonths?: number; certainty?: number; }
type AcceptanceRule =
  | { type:'set'; values:string[] }
  | { type:'range'; min:number; max:number }
  | { type:'any' }
  | { type:'conditional'; ruleId:string; args:Record<string,unknown> };
```

Validate every `value` by its feature definition, never arbitrary executable JS/SQL conditions. Use enums or controlled vocabularies; continuous features normalized [0,1] only where semantically meaningful. Use date ranges, set intersection, explicit option matrices and typed feasibility rules for non-ordinal features. Importance, flexibility and acceptance default to unknown until explicitly elicited; use conservative default importance for scoring ordinary features only, do not treat unknown tolerance as acceptance or infer deal-breakers. Explicit confirmation is separate from evidence coverage; user correction wins over inference. Keep no unneeded raw history after deletion/withdrawal.

### Owner-approved assessment flow amendment — 2026-12-14

Initial matching assessment requires five distinct, active, applicable answered
questions in each of the eight broad macrodomains A–H (40 total), not five in each
dimension and not the full question bank. Skips and inactive answers do not count;
restricted/consent-only topics are never required. This supersedes the earlier
12–18-interaction early-reflection timing and free optional-depth path below.
Show initial progress per area, remaining counts and pause/resume. Present the
recap only after the initial thresholds, then review any unresolved essential
positions/boundaries, check honest regional supply, activate simulated membership
and allow matching. Extra questions are optional for activated members and feed
fresh recommendations. Editing/removal and consent/rights remain available
without payment. Preserve adult, consent, reciprocal and hard-constraint checks;
never promise that forty answers alone guarantee compatible supply or that more
answers guarantee a better match. Remove repetitive privacy/personality-label
boilerplate from assessment presentation while retaining privacy enforcement and
necessary consent/legal/safety information. See `docs/INITIAL_ASSESSMENT.md`.

## 7. Adaptive assessment and original content (M02)

### 7.1 Question bank contract

Use versioned declarative content (JSON or typed TS validated at build/seed). No question text, evidence coefficients, scoring thresholds or branch rules embedded in React pages. Content IDs immutable within version; edits create new versions. Each question has `id`, `version`, `chapterId`, `format`, `prompt`, optional `context`, `options[]`, `prerequisites[]`, `featureIds[]`, `sensitivity`, `estimatedSeconds`, `coveragePriority`, `followups[]`, `skipAllowed`, `revealPolicy`, and `locale`. An option has `id`, `label`, optional icon token, `effects[]`, `branchHints[]`. Effect contains feature ID, observation (typed value), evidence weight (0–1), attribute targeted (`value`, `importance`, `flexibility`, `acceptablePartner`, `certainty`), context tags, and author rationale. Restricted/direct-only fields cannot be updated by inferred effects. Importance, acceptance and own flexibility require explicit targeted responses, not incidental proxy guesses. Validate every option and rule reference; no executable dynamic eval. Distinguish factual constraints, stated preference, hypothetical response and inference.

Formats: scenario cards (2x2 when appropriate, auto single-column for long labels), quick yes/maybe/no/not sure, five-step spectrum, two-option tradeoff, select multiple, prioritized choices (tap order or accessible up/down), timelines/region choices, explicit acceptance/boundaries. A short optional clarification field only when user wants to add context. Show one moment at a time, save immediately, back/edit, skip where permitted, pause/resume, accessible loading and offline error. No correctness, points, levels, streaks or moralizing choices. Randomize equivalent options only where ordering does not carry semantics; persist presented order per assessment instance. Use one neutral scenario to collect evidence for two or three ordinary features where defensible; do not invent unsupported conclusions. Every essential feature has direct confirmation. All content should be original and reviewed for cultural ambiguity and socially desirable answer bias.

### 7.2 Required content inventory

P0 must include at least **120 authored, genuinely distinct questions**, with at least one applicable elicitation path for every scoreable/gating feature, including direct conditional followups; if 120 is insufficient to cover registry, increase count. Aim for 180–250 if time permits. A 300–500 question library is an expansion target, not a reason to delay a working release. No filler, near-identical paraphrases, placeholder content or generated questions without reviewing their metadata. Create one content file per chapter; separate content authors can work on nonoverlapping packs. The first 12–18 interactions must produce a meaningful private reflection; additional questions unlock readiness through domain coverage, not arbitrary completion percentage. Core path must fit ~10 minutes for most users; actual duration measured later. Optional packs can be completed in any order. Use chapter titles, not psychological taxonomy.

| Chapter | Domains | Minimum original scenario/direct prompts | Examples of required coverage |
|---|---|---:|---|
| What you're looking for | A | 16 | intention, pace, exclusivity, family goals, explicit deal-breakers |
| The life you imagine | B,C,H | 20 | home attachment separate from relocation, postgraduate plans, mobility timing, distance feasibility |
| Money and meaning | D | 16 | discretionary money, safety buffer, financial autonomy, supporting family, household responsibilities |
| When life gets complicated | E | 18 | disagreement repair, private space, difficult conversations, boundaries, support |
| Home and belonging | B,F | 15 | parental influence, family responsibilities, culture, living arrangements |
| Your everyday world | F,G,H | 15 | social frequency, friends, routines, leisure, time availability, travel limits |
| What matters to you | B,E | 12 | ethical tradeoffs, equality, explicit optional political/religious issue preferences and tolerance |
| The adventures ahead | C,G | 8 | openness, planning, shared exploration, uncertainty |

These counts sum to 120 and are floors. Store complete feature-to-question coverage report in `docs/FEATURE_COVERAGE.md`. Optional sensitive packs are explicitly marked; skip never blocks access solely for missing optional sensitive answers. Provide followups for non-negotiables, own flexibility, actual partner acceptance and importance independently. No raw political labels or personality types.

### 7.3 Example authoring patterns (implement and expand)

| Moment | Options | Evidence / adaptive continuation |
|---|---|---|
| Imagine a Sunday five years from now. Where does your ordinary morning begin? | familiar neighbourhood / somewhere new in my country / another country / still exploring | tentative location preference; ask which circumstances matter, never infer patriotism from answer |
| A two-year overseas opportunity lands in your inbox. What happens first? | look into it / speak with loved ones / weigh the return plan / prefer to stay | temporary mobility, decision process; ask whether actually searching, time horizon, country set, long-distance comfort |
| You return from a difficult week; friends suggest a spontaneous trip, and you've loosely planned a day with your partner. | keep plan / invite them / discuss options / take trip and plan another day / depends on commitment | tentative planning, social integration, autonomy; distinguish firm promise from loose plan in followup |
| Unexpected ₹50,000 after essentials. Which feels most satisfying? | save / experience / buy something meaningful / help family / split it | preliminary spending priorities; ask emergency buffer and obligations separately; no moral ranking |
| Your shared Saturday falls apart because a booking was cancelled. | improvise / plan alternative together / quiet day / independent activities | planning and shared leisure, not a definitive personality classification |
| After a tense disagreement, both need to decide how to spend the evening. | talk now / take a short break then talk / agree on a time tomorrow / need more context | repair timing, communication; ask whether partner needing a different pace is acceptable |
| Two friends invite you to very different events on the same evening. | choose familiar / try new / join briefly and leave / split plans | social energy, novelty, autonomy; verify in distinct contexts |
| You have six free hours on a weekend. What mix feels right? | mostly together / mix of shared and personal time / mostly separate / varies | shared time preference; followup on actual available hours and acceptance |
| Your future partner has a different location plan. What options would you genuinely consider? | explore third city / temporary distance with reunion / either relocates if feasible / only same-city plan / undecided | direct accepted arrangements and duration; no pressure to compromise |
| A conversation turns to a social issue you disagree about. | enjoy respectful discussion / okay if rarely raised / prefer broad agreement / depends on issue | explicit tolerance only; optional issue-specific direct prompt if consented |

Show meaningful microcopy after 3–6 moments: e.g. “We’re beginning to understand how you make decisions about your future.” No artificial rewards. Chapter recap: 2–4 evidence-backed sentences, confirm/partly/not quite, targeted correction, optional notes. Never interpret skipping as a trait.

### 7.4 Graph and selection algorithm

Store prerequisites as allowlisted predicates (`answer_is`, `feature_known`, `value_in`, `consent_active`, `chapter_seen`, `not_answered`, `essential_missing`). Allow reusable followup nodes with max visits, no unbounded cyclic traversal. On every response transaction, persist original answer + question version + idempotency key, resolve branch eligibility, invalidate dependent evidence when parent response changes, recompute profile version, then determine next question. Do not reset unrelated answers unnecessarily; excluded responses are not used until valid again. A resumed session continues from authoritative state. Choose essential uncovered prompts first; then score eligible optional questions by `(0.35*uncertaintyReduction + 0.25*relationshipRelevance + 0.20*conflictResolution + 0.20*coverageUsefulness)/effort`. Normalize ingredients, use deterministic tie-break, budget sensitivity and consecutive topics, exclude previously skipped unless user reopens. Early selection is based on information gaps, not an individual's private details leaking from other members. Candidate-based information usefulness can use aggregate domain coverage only, never suggest a specific member's hidden answer. Version weights; default to non-sensitive topics. If no eligible prompt, recap and offer next chapter or completion. All graphs validate reachable nodes, allowed values, restricted feature mapping and no cycles without guard.

## 8. Profile inference and self-reflection (M03)

Maintain immutable original responses while active and current derived feature state. On a new response, derive explicit evidence entries with question/version, option, context, target attribute, weight, created time, and active flag. For ordinary ordinal values only, weighted mean = sum(w*x)/sum(w); evidence strength heuristic = min(1,sum of distinct question-group weights / configured coverage target), cap correlated repeated evidence. Boolean/category evidence uses weighted tallies with conflict threshold and unknown if no clear winner; sets preserve explicit choices, timelines preserve intervals, conditional values preserve rule IDs. Unknown never becomes zero or midpoint by default. Conflicting contextual observations become separate contexts or a clarification request, not a misleading average. Use source precedence: latest user correction/confirmation for that attribute > direct answer > inferred estimate. Explicit correction remains authoritative until user revises it. Do not silently adjust confirmed values with subsequent inferred evidence. Recompute only affected features; update monotonically increasing `profile_version`; enqueue invalidation. Withdrawal removes restricted purpose data from active matching/analytics and invalidates dependent recommendations.

Reflection cards: `id`, `profileVersion`, `featureRefs`, `evidenceRefs`, neutral sentence, uncertainty/coverage, visibility private, confirmation state. Deterministic templates compose statements from approved facts, e.g. “You’ve indicated that you would consider temporary work abroad if you could plan around existing responsibilities.” Show why the system believes this from own responses, allow confirm, edit specific attribute, not quite, remove/suppress, optional additional context (private and not parsed into sensitive labels). No clinical claims or hidden political/personality identity classifications. If optional note adds useful information, let user select a structured clarification; do not auto-score free text. Public profile preview only exposes separately approved statements, never full profile or evidence. Future update UI for changed plans, stale timeline review, visibility reset and user-controlled correction. Coverage by domain = weighted fraction of applicable features with enough evidence; mark optional excluded features not applicable rather than punishing skips. UI says “we know enough about X to begin” rather than fake accuracy percentages.

## 9. Matching, supply and hybrid discovery (M04)

### 9.1 Candidate eligibility and scoring

Run hard eligibility in indexed SQL first: same cohort/mode, both adults, active membership/available discovery, mutual explicit gender/age/region preferences, eligible intentions, no block/suspension/prior pass (unless explicit undo), no already active pair, no exhausted introduction capacity, current activity, no confirmed hard conflict. For supply estimate the requester may be free and has completed readiness; the other member must already be activated and actually available. Actual discovery requires paid/demo entitlement on both sides. Confirmed incompatible non-negotiables exclude; missing information needed to check a hard constraint means pending clarification, not automatic pass. Do not reveal which specific criterion another person failed. Region uses explicit accepted cities and curated coordinates or city-level distance, never exact user location. Allow reciprocal remote preferences if both accept distance. “Active” initial default: activity within 14 days, opted into discovery, spare active connection capacity; configurable and truthful.

Directional compatibility per feature: compare B's actual preference with A's acceptable partner positions. For ordinal normalized gap `d`, tolerance `t` if explicitly supplied, penalty `importance * max(0,d-t)`. For categorical use explicit acceptable sets or comparator matrix, never distance between arbitrary IDs. Sets use meaningful overlap only when shared activity is actually needed; complementary interests are not incompatibility. Time windows use interval overlap and explicit conditions. If acceptance unknown, do not assume yes: use ordinary soft preference similarity as limited evidence when applicable, otherwise unresolved. For common plans, search bounded allowed alternatives both users explicitly permit; do not treat willingness to change as consent to an arrangement. Maintain directional scores `sA`, `sB` weighted by relevant importance across comparable known features, and coverage based on relevant feature weights. Avoid a dimension with many correlated keys dominating: normalize within dimension, then combine domains. No scores on sensitive identity or demographics; explicit disclosed preferences can determine allowed compatibility for a specific topic only if both opt in and policy permits; restricted items never lower score merely because unknown. Use a documented initial weighted comparator implementation; harmonic mean `2*sA*sB/(sA+sB)` (0 if both zero) penalizes one-sided match. Practical feasibility separate (location, time, timelines) with hard conflicts gated. Ranking score combines mutual fit, practical feasibility, information coverage and bounded fair exposure, not commercial spending. Initial configurable default fit 0.70, feasibility 0.20, coverage 0.10; fair exposure only as constrained tie-break, no hiding stronger compatible options to maximize payment. Illustrative defaults require calibration, not scientific claims. Use minimum mutual directional fit 0.55 each, mutual fit 0.65 and relevant evidence coverage 0.50 as adjustable starting thresholds; do not market them as validated. Always explain uncertain areas.

Cross-feature rules are typed config: location mismatch + both explicitly permit temporary distance + intersecting reunion window => feasible with topic to discuss; different social frequency + both accept independent social activity => manageable; household chores + both career constraints => check acceptable division; different spending preferences + mutually accepted separate/joint financial plan => possible accommodation; incompatible child intention with confirmed hard boundary => exclude. Rules can mark feasibility/acceptance, never override confirmed boundary or consent. No automatic adjustment from protected attributes. Store reason codes and evidence IDs server-only; public explanations use only mutually shareable data and neutral general topics. E.g. “Your plans for the next few years broadly align” only when disclosure-safe, not “they don't believe in X.” If a reason could reveal restricted/private responses, omit it; show generic safe prompts without individualized sensitive clues. No false precision: display Strong alignment / Worth exploring / Still learning, domain descriptions and coverage, not probability of finding love. Optional internal percentages are normalized heuristic scores, not accuracy.

### 9.2 Honest supply before payment

Compute fresh candidate availability with eligibility, scoring threshold, active capacity and reciprocal preferences. Count distinct currently activated candidates, not free signups, liked profiles, pending or inactive members. Estimate range by predefined bins, e.g. 5–9, 10–19, 20–39, 40+, but never overstate: label estimate range clearly, lower bound based on real count; suppress counts below 5 and sensitive micro-cohort breakdowns. Prefer “There is currently enough activity in your selected region to begin introductions” and “We found an estimated 5–9 currently available members whose stated preferences may align. This is not a count of people interested in you. Availability changes.” Evaluation cohort clearly says all members fictional. If insufficient eligible candidates (default at least 5 distinct candidates, plus configurable capacity buffer and readiness), show “We’re not accepting membership for your search yet”; offer waitlist and no checkout. Recheck immediately before checkout creation and payment; stale estimate cannot grant access; if availability drops, return no-charge wait state. Supply is not a reservation or guarantee; disclose delivery period, credit replacement/refund policy. Do not display names, blurred avatars or small-region/attribute counts before membership. Rate limit and cache only per user/version briefly; invalidate on material profile/eligibility/capacity changes. Do not fabricate demand to address cold start.

### 9.3 Discovery and allocation

Batch of 3–5 curated recommendations with at most 2 active connections/reservations per user by default; users choose interested/pass, no infinite swiping. Interest independent, pending interest is not romantic acceptance; if both accept atomically create canonical unordered pair connection, reserve one credit each, verify membership/capacity/block state again. If unavailable do not consume credit; friendly stale state and refresh. Cap recommendations per recipient and time window; fairness tie-break favors underexposed eligible members without sacrificing hard compatibility. Refresh bounded when batch resolved or preferences change; no daily attendance requirement. Don't reveal rejection reason. Store snapshots with score model/version/profile versions, expiry and public explanation. No global all-pairs materialization: shortlist SQL via city, eligibility, active state; score bounded page of candidates, cache top-K per viewer/version; use cursor/batch jobs as pool grows. Explicitly exclude blocked pairs immediately even if cached. At scale, candidate retrieval service/index can be swapped behind `CandidateRepository`; relational source remains authoritative. Optional future vector approximate retrieval only for ordinary compatible features, exact re-rank and safety filters mandatory. Avoid AI runtime or training in evaluation.

## 10. Membership, simulated payment and credit ledger (M05)

**Founder decision: simulate only the payment portal. All membership, eligibility, ledger, matchmaking, game, message, admin and privacy state must be functional and persisted.** Deploy a live evaluation app, not a real-money business. No Razorpay/Stripe/UPI SDK, no card fields, no payment credentials, no bank collection, no real charge or actual refund. Do not build an unused real-provider implementation; retain interface boundary for future integration. Explicit labels on checkout, landing and receipts. Evaluation membership default one-time ₹599 for five qualified introductions, configurable plan version. Initial founder experiments ₹299–₹999, future tiers only as evidence improves; no boosts, subscriptions, upsells or paid visibility. Display delivery window (proposed 90 active days, pauses stop clock), no false guarantee of relationship, policy for unused credits and insufficient service; real cash refunds are future commercialization decisions. In evaluation, restore credits and record simulated refund state where appropriate, no monetary claim.

`PaymentProvider` interface: `createOrder({orderId, amountPaise, currency})`, `completeDemo({orderId, actorId, idempotencyKey})`; normalized `PaymentResult` includes provider enum `demo`, order ID, status, provider reference, simulated true. Only DemoPaymentProvider implemented; live payment disabled; route requires server evaluation mode and an authenticated, email-verified eligible account, not an invitation. Checkout flow: GET membership plan/eligibility -> POST order (server looks up price and snapshot, stores `pending`) -> `/checkout/[orderId]` (owner-only) -> click **Pay ₹599 — Demo payment** -> POST `/api/v1/checkout/{id}/pay` -> transaction locks order and account, rechecks ownership/eligibility, deduplicates key, writes simulated payment `succeeded`, creates membership package and credit grant exactly once, records entitlement/audit, returns authoritative receipt and redirects. Repeat clicks/reload/concurrent tabs return same result. Cancel leaves pending/cancelled with no grant. If supply changes, return conflict and waitlist; never create grant from client redirect or success query param. No client price, membership boolean or localStorage as authority. Set `PAYMENT_MODE=demo`, `ALLOW_REAL_PAYMENTS=false`, `APP_MODE=evaluation`; fail startup if incompatible config. Receipt labels “Simulated — no money charged.”

Ledger append-only with unique business event IDs: `grant`, `reserve`, `release`, `consume`, `restore`, `expire` (only transparent explicit package terms). Track available/reserved/consumed by transactional entries, reject negative balance, pair reservation locks both account rows sorted UUID order, exact reservation IDs per pair and membership lot. Example initial grant 5 -> reserve 1 (available 4, reserved 1) -> consume (available 4, reserved 0, consumed 1); if no qualification release -> 5 available. A qualified introduction requires genuine reciprocal participation plus explicit independent confirmation (e.g. both agree they had an initial conversation/activity); not merely match creation, message count, or agreement on values. Neither game nor disclosure mandatory. Confirmation UI private, no pressure, no access restriction if decline. Reservation expires after configurable period (default 7 days without meaningful reciprocal progress) and releases; if both continue but no qualification, allow one extension then release and maintain existing chat without using a credit unless both explicitly qualify and capacity allows. Report/block/early nonresponse releases unconsumed credits, moderator may restore consumed credits for fraud/misconduct with audited reason. Ending a connection or refusing a question never penalized. No forced repeat purchase. Exhausted credits prohibit new reservations, not existing chat. Focus mode pauses new discovery without expiry loss; elapsed active delivery time calculated server-side. Exit feedback categories found connection, exploring, taking break, dissatisfied, other, prefer not to say; inactivity unknown. No automated conclusion of success. Job/lazy reconciliation idempotent and bounded.

## 11. Connections and relationship lifecycle (M06)

Connection pair canonical `user_low < user_high`, unique active pair per cohort; history retained according to policy. Interest state `pending/withdrawn/accepted/declined/expired`; server ensures authorized viewer had valid recommendation, no block, current eligibility. Two mutual interests trigger atomic reserve and create connection with participant records. Connection states reserved/qualified/closed/blocked/expired. `closed` or `blocked` denies new messages/activities immediately; history access governed by privacy policy (block should not reveal contact info). Either member can leave, skip activity, withdraw, report or block at any point. Private individual focus settings do not claim the other is committed. `qualification_confirmations` unique per connection/user; both affirmative creates consume transaction exactly once; users can decline without disclosing reason. Maintain participant unread/last read, state version, timestamps, shared topic permissions. Outcome feedback separate from public pair state. Send durable in-app notifications without revealing private profile details. Use synthetic eval account pairs with mutual recommendations and distinct statuses; include at least one fresh mutual-interest flow not pre-baked.

## 12. Pair-specific game and WHY engine (M07)

### 12.1 Game mechanic library and generation

Build reusable mechanics with actual interaction state, not six static screens. P0 all six mechanics available, at least 24 original scene templates (four per mechanic) plus followups and branches; aim 36–48 for diversity. Each game has 3–5 short rounds, optional completion, synchronous and asynchronous support, both members see same scenario version. Mechanics:

| Mechanic | Interaction | Purpose |
|---|---|---|
| Read My Mind | privately choose and optionally predict partner choice, reveal only when both submit | curiosity; never score accuracy as relationship quality |
| Our Little Adventure | choose options to co-plan a fictional weekend, then agree on one shared arrangement or preserve separate picks | collaborative decisions |
| The Story Behind It | choose a meaningful memory/experience prompt, optional written or chat explanation | WHY and reciprocal self-disclosure |
| Switch Perspectives | select how to approach a neutral dilemma, then explore partner's perspective, optional alternative | empathy without pressuring compromise |
| Build a Life | mutually opt into deeper hypothetical future planning, choose compatible arrangements | realistic life exploration |
| Something New | choose interests, swap recommendations or co-select new experiences | complementary interests |

Template schema: `id,version,mechanic,stage,topicIds,featureRefs,relationKinds[],sensitivity,requiredPermissions,estimatedSeconds,scene,options[],roundType,followups[{predicate, prompt}],nextTemplateRules`. Topic kinds: safe common ground, shared objective/different motivation (only if actual stated), manageable difference, complementary interests, unknown topic, practical future. Pair context derives feature relation only from information both have explicitly allowed for pair personalization; private info may still be used for matching but must not influence a prompt that leaks it. Restricted topic suggestions generic and independently opt-in on both sides before presentation; no prompt such as “why are you against X?” based on hidden stance. Avoid sensitive questions in first games. Both users can skip and no penalty. No winner, points, agreement meter, leaderboards or forced intimate disclosures. Never use gameplay to overcome known non-negotiables. First activity personalized via safe shared topics and neutral variation; later select new relevant topics with both consent and stage readiness. Each pair gets deterministic template selection with seeded tie-break, exposure/history exclusion across matches, fallbacks when little shareable info exists. Keep prompts locally authored, no LLM runtime needed. Branch on actual joint choices; reveal follow-up asks WHY without suggesting judgement: “What makes that option appealing to you?” / “What shaped how you think about this?” / “What would a different arrangement look like for you?” Do not claim two equal answers imply identical motivations.

### 12.2 Required example sequence

`48 Hours, Two People`: free weekend and ₹15,000 -> mountains/beach/new city/stay in and save -> both choose privately -> reveal -> “What makes that weekend special for you?” -> weather changes the plan, choose spontaneous/quiet café/replan/separate time -> reveal -> optional discussion -> next scene adapts to both choices (e.g. shared goal with different pace). For deeper mutually consented round, hypothetical job email during trip and discuss priorities without disclosing hidden relocation answer. `Unexpected Sunday`, `A Day Without Plans`, `Two Tickets`, `Build Our Ideal Week`, `The Home We Imagine`, `What Made You Choose That?` are other original scenario families to develop. Include multiple plausible choices with no obviously correct moral answer. Avoid copying 36 questions or proprietary couples questionnaires verbatim.

### 12.3 Game state and realtime

`game_sessions`: connection, template bundle/version, stage (`invited/active/completed/declined/closed`), current round, state_version, created by. `game_participants`: consent/join/skip and timestamps. `game_rounds`: ordinal, template version, prompt/options snapshot, state (`open/revealed/skipped/closed`), version. `game_answers`: unique `(round,user)`, selected choice(s), submitted timestamp; cannot read partner answer before reveal. Both independently submit via transaction, lock round, validate active connection/consent/options, create answer, if both present set `revealed` and durable event exactly once. Can edit before submit; after submission locked until reset with both consent (P1), no guessing from API response timing. Before reveal API returns own answer and “waiting for partner” only. After reveal return allowed answers and follow-up. Optional WHY can be ordinary chat linked to scene or shareable `game_reflections`; no auto-scraping private chat. If either skips, show neutral skip and advance only with both continuing; unanswered response never exposed. Game invitation decline does not end connection; users can chat immediately. Both can leave at any point; pause and resume from DB across devices. Realtime notification carries opaque game/round ID and version, fetch authorized snapshot; do not broadcast hidden choice payload. Guard stale concurrent next requests by version/unique round; transition in transaction. Discoveries tab only contains mutually revealed game choices and explicitly shared reflections; private assessment remains private. Prompt to update individual's profile is optional and explicit, never automatically change from pair response. Track gameplay completion/skip only as nonjudgmental operational data, not hidden personality rating.

## 13. Chat, notifications and media (M08)

Text chat real persisted history (P0), not mock bubble content. `messages(id,connection_id,sender_id,client_message_id,body,kind,related_round_id,created_at,deleted_at)` unique sender/client key; sanitize plain text, cap length (e.g. 2000 chars), rate limit, no HTML rendering or arbitrary embedded URLs. Only active authorized connection participants can send; read subject to participant/access/block state; avoid leaking presence; pagination stable `(created_at,id)`. Optimistic local state with pending/failed/retry, authoritative deduped results and reconnect fetch; asynchronous use without both online. Typing indicator/read receipts optional P1 and privacy-controlled. Private Supabase Realtime channel or user-owned notifications table with RLS; use generic invalidation event and fetch authorized data; never publish raw evidence/private choices. If realtime unavailable, 5–10s bounded polling when visible, manual refresh and exponential backoff; no infinite busy loop. `notifications` per owner, unread/read, category, opaque entity ID, generic payload; click verifies current permission; no sensitive notification titles. No external push/email required beyond Auth capabilities. Attachments in chat P1; P0 profile photo upload to private storage with owner path and server authorized access for paid eligible recommendation/connection, size/type checks, strip EXIF metadata by safe re-encode, no SVG/HTML, random file IDs, short-lived signed URL (or authenticated stream), delete/revoke references and avoid caching; evaluation uses explicitly fictional avatars. Default no photo required for demo. Do not claim E2E encryption; TLS, access control, provider encryption as actually configured. No private message exports to commercial analytics.

## 14. Trust, privacy, research and administration (M09/M10)

P0 permits public email registration on HTTPS without an invitation. Require verified email, server-checked adult eligibility and required consent before member access; retain provider abuse protection and server-side authorization. This owner-approved registration change does not claim that commercial payment, legal, moderation staffing or age-verification readiness has been completed. Evaluators may still use supplied synthetic test accounts; synthetic data cannot be presented as real relationship opportunities. No import of eLitmus records. Keep public pages honest. Age attestation is not verified identity. Support report categories harassment, scam, impersonation, unsafe behavior, underage concern, inappropriate content, other; minimal notes/selected evidence with explicit notice. Block immediately bidirectional in discovery, connection sends and activities; release applicable credit reservations. Report without blocking allowed, report history private, case ID returned. Moderator queue with status open/in_review/resolved, severity, assigned actor, scoped evidence, actions warn/restrict/suspend/restore/dismiss; audited timestamps and reason, no unrestricted private questionnaire browser. Only designated admin can assign roles; seeded moderator distinct. Provide community rules, safe meeting guidance (public place, trusted contact, avoid sending money, report/leave), support contact config and emergency advice appropriate to region; no claim of 24/7 human moderation. Rate-limit signup, login as provider supports, assessment, interest, payment, chat, reporting, availability and exports using DB counters or host primitives; no IP tracking beyond necessary security logs/retention. Prevent XSS, CSRF, SQL injection, IDOR, mass assignment, secret exposure and cross-cohort leakage. Server validate content, storage and permissions; deny by default.

Data rights: settings view privacy and purpose, update/withdraw research consent at any time, optional topic consent controls, private profile correction/export, deletion request with re-auth/confirmation. Export own data only; exclude partner private data (redact messages/other identifiers as required); signed short-lived or direct authenticated JSON download; no public links. Deletion immediately hides discovery and closes active matchmaking, revokes sessions/entitlements, deletes storage, questionnaire, raw evidence, derived profile, private notes and analytics contribution where retained; handle shared message/report evidence by documented minimal necessity and retention with redaction/pseudonymization; actual Auth deletion service operation with retry state; show completed only after operations verified. Audit and security logs minimal without sensitive content. Configurable retention, proposed deleted-account job <=30 days and short-lived operational logs 30 days subject to justified exceptions; avoid promising instant backup deletion; state actual provider backup limitations. Provide consent history and data request status. No private data in logs, error monitoring, model prompts or Git.

Research: voluntary separate opt-in off by default, no service penalty; explain purposes and example reports before opt-in. Store consent scope/version, active status; aggregate only eligible consenting records in isolated schema/service, never raw downloads to outside parties. External report product P2; P0 working admin dashboard over explicitly synthetic consenting research cohort, with safe approved metrics (e.g. broad region and willingness to relocate, dual-career preference, broad age bands if sufficiently large). Predefined dimensions, no arbitrary filters/joins, minimum group AND complement size default 30, suppress small cells and overlapping differencing, coarse bins, bounded release frequency, no individual rows, no political/religious/intimacy/orientation segments in P0 external reports, no recruiter or ad targeting. Add noise/differential privacy and expert reidentification review before actual external release; suppression alone not proof of anonymity. Withdrawals affect future processing; genuinely anonymous already released aggregates cannot be linked back. No raw chat, photos, private notes, labels, individual inference or contact info for research monetization. Admin metrics distinguish availability, paid/demo activation, mutual interests, qualified introductions, positive exits, dissatisfied exits, unknown/no response; denominator all eligible or paying cohort as appropriate, no treating inactivity as successful relationship. Show no synthetic outcomes as actual business results.

Legal pages P0: terms (18+, demo, no relationship guarantees, service limits, conduct, account rights), privacy (purposes, types, recipients/processors, consent, retention, access/deletion, contact, no sensitive profile sale), refund/credits (simulated payment, allocation/qualification, pause, replacement, no money charged), research separate notice, community safety. Use actual operator contact placeholder configuration requiring owner input before live public release; evaluation clearly identifies project/demo and valid support channel if supplied. No legal-compliance certification. India DPDP Act/Rules phased implementation; review current notified commencement, consumer protection, intermediaries/IT obligations, payment terms and age assurance with qualified counsel before real public launch. GDPR special category obligations if targeting EU; no international rollout by default. Reference official [MeitY data protection framework](https://www.meity.gov.in/data-protection-framework), [GDPR legal text](https://eur-lex.europa.eu/eli/reg/2016/679/oj). Do not reuse recruitment consent as dating consent. No real payment in this release by founder decision.

## 15. Database schema and concurrency ownership

Primary agent owns schema contract and migration numbering; agents submit additive migrations in assigned range, integration agent reviews foreign keys and applies in dependency order. All UUID PKs, `timestamptz`, version fields where optimistic state matters, check constraints, FK delete policies explicit, unique idempotency constraints. Monetary integer paise. Private tables server-only schema or RLS with minimal grants; default deny. Use migration-generated TS DB types. Never put entire user profile in publicly readable view.

| Table(s) | Key fields / invariants | Module |
|---|---|---|
| accounts | auth user PK, mode/cohort, role, status, DOB private, onboarding/discovery states, last_active, profile_version | M01 |
| member_profiles / public_profiles | owner PK, region, bio, approved shared fields, avatar ref; whitelist projection | M01 |
| partner_preferences / boundaries | owner, explicit eligibility sets/ranges, intention, region, hard conditions/version | M01 |
| regions / invites / consents | curated city IDs, optional legacy invitation records (never required for public signup), user/purpose/version/withdrawal | M01/M09 |
| feature_definitions / questions / question_versions / chapters | unique content/version keys, typed JSON metadata, immutable published version | M02 |
| assessment_sessions / responses | owner, chapter/path, question version, option JSON, request key, active revision, timestamps | M02 |
| feature_evidence / feature_states / reflections | owner + feature, typed value/context, attribute, strength/source, evidence refs, current version | M03 |
| recommendation_batches / recommendations | viewer, candidate, cohort, profile versions, algorithm version, rank, safe explanation, expiry; unique batch/candidate | M04 |
| availability_snapshots / waitlist | owner, region, readiness version, private count, public bin, computed/expiry, status | M04 |
| plans / orders / payments / memberships | plan version price/credit count, owner, status, demo flag, unique order payment and membership, delivery clock | M05 |
| credit_entries / credit_reservations | owner/member lot, event key unique, event type/quantity, connection, state; transactional balance | M05 |
| interests / connections / connection_members | directed unique interest, sorted pair/active unique, state/version, member capacity | M06 |
| qualification_confirmations / outcomes | connection+member unique, choice, timestamp; private outcome and optional consent | M06 |
| game_templates / game_sessions / game_participants / game_rounds / game_answers / game_reflections | immutable template snapshot, participant consent, round index unique, answer user unique, reveal state/version | M07 |
| messages / notifications / media | connection+sender/client id unique, cursor, user notifications, private path/owner and approved access | M08 |
| blocks / reports / moderation_actions / privacy_requests | directional block unique, case actor/target/status, scoped evidence, reason audit, request lifecycle | M09 |
| research_consent (or purpose-specific consents) / aggregate_releases / metric_events | scoped consent, approved group release, minimized event identifiers/cohort | M10 |
| outbox / idempotency_keys / rate_limits / audit_events | unique event key, job cursor/attempt, request actor/route, scope/counter, minimal metadata | M00 |

Indexes: `accounts(cohort,discovery_state,last_active)`, region+cohort, owner foreign keys, preference region join, active pair uniqueness (partial unique), `recommendations(viewer,expires_at,rank)`, `interests(target,status)`, `connection_members(user_id,state)`, `messages(connection_id,created_at,id)`, `game_rounds(session_id,ordinal)`, `notifications(user_id,read_at,created_at)`, `outbox(status,next_attempt_at)`, `reports(status,severity,created_at)`. Apply indexes appropriate to actual SQL plan, avoid unnecessary duplicate. All mutating RPC use `auth.uid()` where called by user, trusted server validates actor and privilege; security definer functions fixed search_path, explicitly revoke PUBLIC execute, restrict grant, no dynamic SQL. Cross-row transitions use transaction with sorted locks and version checks. RLS: own private records only, candidate public projection only with valid paid recommendation or connection, participant-only chat/games, partner answers only on reveal, moderator scoped reports only, research aggregates role-restricted, no browser writes to payments/ledger/roles/audit. For public media, avoid public buckets; server checks current connection/recommendation. Test access from direct Supabase client not only route handler. Jobs use transactional outbox, retry bounded, idempotent. No destructive production reset; migrations tracked and backups/rollback notes for critical changes.

## 16. API contracts

All endpoints `/api/v1`; use authenticated cookie and origin checks; `Result<T>` as section 3.4, Zod schemas in `src/contracts`; private no-store; GET never changes business state (lazy reconciliation via explicit POST or server job). All POST request IDs/idempotency where retryable. `actorId` derived server-side. Version on edits and state transitions. Routes grouped by module; API surface may use equivalent server actions if same guarantees, but preserve documented contracts and consistent errors.

| Method/path | Input / authoritative result | Owner |
|---|---|---|
| GET `/me`; PATCH `/me/profile` | own summary / allowed profile patch+version | M01 |
| PUT `/me/preferences`; POST `/me/consents` | explicit mutual prefs/boundaries; purpose/version/decision | M01 |
| POST `/media/profile`; DELETE `/media/{id}` | validated owner upload/delete, approved metadata | M01/M08 |
| GET `/assessment/chapters`; POST `/assessment/start` | chapter progress; chapter ID -> session+first question | M02 |
| POST `/assessment/{id}/answer` | question version, option(s), request key -> saved, next/recap | M02 |
| POST `/assessment/{id}/edit`; POST `/assessment/{id}/skip` | target revision/option -> recomputed branch | M02 |
| GET `/reflection`; PATCH `/reflection/{id}` | private statements; confirm/correct/remove, version | M03 |
| PATCH `/features/{id}` | typed own correction, importance/acceptance/flexibility/visibility | M03 |
| POST `/availability/refresh`; POST `/waitlist` | region preferences/version -> honest bin/readiness; waitlist confirmation | M04 |
| GET `/membership/plans`; GET `/membership/me` | approved plans and own balances/receipt | M05 |
| POST `/checkout/orders`; GET `/checkout/{id}` | plan version -> owner order; actual stored details | M05 |
| POST `/checkout/{id}/pay`; POST `/checkout/{id}/cancel` | demo idempotent success receipt+membership, or cancel | M05 |
| GET `/discover`; POST `/discover/refresh` | curated current batch; bounded refresh | M04 |
| POST `/discover/{id}/interest`; POST `/discover/{id}/pass` | current recommendation -> pending/mutual/pass state | M06 |
| GET `/connections`; GET `/connections/{id}` | authorized summaries/detail | M06 |
| POST `/connections/{id}/qualify`; POST `/connections/{id}/close` | private confirm/decline; close and release where needed | M06 |
| PATCH `/me/discovery`; POST `/me/outcome` | pause/resume/exit, private feedback | M06 |
| GET `/connections/{id}/activities`; POST `/connections/{id}/activities` | allowed list; create personalized game invitation | M07 |
| POST `/games/{id}/join`; GET `/games/{id}` | join/decline; authorized snapshot | M07 |
| POST `/games/{id}/rounds/{roundId}/answer` | selected option(s), expected version, idempotency -> waiting/reveal | M07 |
| POST `/games/{id}/rounds/{roundId}/skip`; POST `/games/{id}/advance` | consent/version, authoritative transition | M07 |
| POST `/games/{id}/reflect`; POST `/games/{id}/close` | explicitly shared WHY, end game | M07 |
| GET `/connections/{id}/messages`; POST `/connections/{id}/messages` | cursor; client ID/body/round reference -> saved message | M08 |
| GET `/notifications`; POST `/notifications/{id}/read` | owner list; mark read | M08 |
| POST `/blocks`; DELETE `/blocks/{id}`; POST `/reports` | target authorized relationship context, report category/optional evidence | M09 |
| POST `/privacy/export`; POST `/privacy/delete`; GET `/privacy/requests` | reauth as appropriate, own data/request state | M09 |
| GET `/admin/reports`; POST `/admin/reports/{id}/action` | scoped moderator queue and audited action | M09 |
| GET `/admin/metrics`; GET `/admin/research` | role-guarded suppressed aggregates, cohort clearly labelled | M10 |

Error codes include `NOT_READY`, `INSUFFICIENT_SUPPLY`, `NOT_ACTIVATED`, `NO_CREDITS`, `CAPACITY_FULL`, `STALE_PROFILE`, `ROUND_WAITING`, `CONNECTION_CLOSED`, `CONSENT_REQUIRED`, `DEMO_ONLY`, `RATE_LIMITED`. Do not disclose another user's private status; map to generic messages. Never return partner answer/evidence in hidden payload. Admin metrics no raw download. Primary records final routes and any justified modifications in docs.

## 17. OpenCode orchestration: generate work packets and execute in parallel

The primary build agent must implement rather than only output planning files. Read this spec in full. Detect installed OpenCode version and actual available subagent/worktree tooling (`opencode --version`, `opencode --help`, official [agents](https://opencode.ai/docs/agents/), [tools](https://opencode.ai/docs/tools/), [permissions](https://opencode.ai/docs/permissions/)). V1 vs V2 config differs; use installed schema, do not blindly copy outdated permissions or invented parallel commands. Use configured primary build agent and general/specialized subagents where supported; actual available concurrency depends on provider limits. If parallel invocation unavailable, use independent worktrees and sequential subagent sessions; preserve boundaries and report limitation. Do not grant blanket destructive shell permissions, expose credentials or call unauthorized providers. Use user-approved OpenAI/OpenCode credentials; never commit API keys or transmit user data. Build uses no AI API runtime.

### 17.1 Bootstrap owned by primary (M00)

Inspect existing repo first, do not overwrite work. If empty, initialize official starter in repo, install minimal dependencies and shadcn components, lock package versions, establish config/auth core/shared DTOs, DB schema contract, route skeleton, design tokens, migration order, and a clean base commit. Create root `AGENTS.md` containing this spec as authority, ownership rules, commands, safety and no-placeholder policy. Generate `docs/CONTRACTS.md`, `docs/SCHEMA.md`, `docs/DECISIONS.md`, `docs/FEATURE_CHECKLIST.md` (copy section 20 IDs), `docs/PRODUCT_RATIONALE.md`. Create actual separate Markdown files below, each detailed enough to execute independently. Generate module agent definitions using installed OpenCode documented format if useful. Do not wait for approval of every routine implementation decision. Ask owner only for missing essential credentials/authorization.

### 17.2 Required agent work packets

| ID / Markdown file under `docs/modules/` | Exclusive ownership | Dependencies / outputs |
|---|---|---|
| M00 `00-platform.md` | root, core/contracts, migrations orchestration, CI/build scripts, shared design tokens | base scaffold and common types, integration only primary |
| M01 `01-identity-onboarding.md` | identity, auth/onboarding/profile basics, regions/invites | M00; account/preferences interfaces and eligibility |
| M02 `02-assessment-content.md` | assessment, feature catalogue, question packs, renderer and graph | M00; question/response contract, coverage report |
| M03 `03-inference-reflection.md` | inference, feature state, reflection/corrections | M00/M02 contract; profile version and safe summaries |
| M04 `04-matching-availability.md` | matching, recommendation/discover, supply/waitlist | M01/M03/M05/M06 contracts; score and allocation services |
| M05 `05-membership-demo-checkout.md` | membership, orders/demo payments/ledger/reservations | M00/M01/M04 contract; entitlement & atomic credit primitives |
| M06 `06-connections-lifecycle.md` | interests, connection transitions, focus/exit/qualification | M04/M05 contract; participant checks and lifecycle events |
| M07 `07-pair-games.md` | game content/engine, activities, discoveries UI | M03/M06 contracts; persisted game reveal and WHY |
| M08 `08-chat-notifications.md` | chat, notifications, realtime, private media helpers | M01/M06/M07 contracts; real messages, replay |
| M09 `09-trust-privacy.md` | trust, reports/block/moderation, privacy rights, legal pages | M00/M01/M06 contract; access rules and deletion |
| M10 `10-research-metrics.md` | research consent handling/aggregate queries/admin metrics | M01/M09 contracts; suppressed synthetic reports |
| M11 `11-pwa-ui.md` | shell/components/ui, manifest, service worker, public landing, responsive integration | M00; shared reusable components, PWA install |
| M12 `12-seed-deploy-submit.md` | seed scripts, deployment and submission docs | all contracts; fictional accounts, live deployment, README (primary reviews) |

M02 can delegate content packs to distinct authors only if installed agent permissions allow; otherwise primary launches separate agents scoped to chapter files. M07 can split mechanic template packs similarly. No two agents edit same file. Primary owns shared route layout, package files, env file, shared exports and migration consolidation; agents request changes via progress file, do not rewrite common files. M01 owns profile basics; M03 owns reflection route; M08 owns chat component, M06 owns connection shell; M11 owns generic shell, not domain UI; M09 owns legal, M11 links them. M10 owns research UI, M09 owns consent record primitive. Clarify integration seams before branching. Each packet must include goals, non-goals, exact paths, required schema/routes/DTOs, dependencies, UI states, business/safety invariants, checklist IDs, completion criteria, and handoff. Agents read packet plus master relevant sections, not invent new product. They must return commit/branch, files, migrations, actual implemented states, minimal verification commands/output, decisions, blockers and integration requests in `docs/progress/Mxx.md`. Never mark P0 done for stub, fixture-only UI or TODO.

### 17.3 Parallel waves and integration

- Wave 0: primary scaffolds, contracts and schema keys first. Freeze public interfaces before subagents start; migration ranges M01=0100..., M02=0200..., etc. Use `YYYYMMDDHHMMSS` chronological Supabase names with primary allocated noncolliding ranges; dependency FK may be deferred to integration migration. All agents branch from shared base; use actual git worktree or isolated OpenCode worktrees, not simultaneous edits in one working tree. Limit concurrency to provider quotas and hardware; e.g. 3–4 at once. Preserve uncommitted user work. Never run agent migrations against production independently.
- Wave 1: M01, M02, M11 and M09 base schemas/UI/legal in parallel. M05 ledger core and M10 synthetic aggregate core can work on stable contracts. Content packs can run in parallel separate files. Merge reviewed commits in dependency order; primary regenerates DB types and shared contracts if required.
- Wave 2: M03 and M04 scoring/supply, M05 checkout, M06 lifecycle against contracts. M04/M05/M06 circular business dependency resolved by public interfaces: M04 reads entitlement/capacity, M05 consumes eligibility snapshot via authorized service, M06 calls atomic reserve; no import cycles, inject interface or DB RPC. Merge and wire authoritative services; no mocked dependency left in final.
- Wave 3: M07 pair games, M08 chat/notifications, M09 final trust and M10 metrics in parallel; M12 seed/deployment docs can prepare from frozen contracts. Merge game and chat by shared round reference contract.
- Wave 4: primary integrates all routes, removes scaffolding placeholders, validates content coverage, runs minimal gates, applies versioned migrations to authorized evaluation DB, seeds synthetic accounts, deploys directly to live HTTPS, verifies real evaluator journeys. No staging environment or large test-writing sprint. Fix failures immediately. Final checklist with concrete paths and live verification, not mere plans.

Use `git worktree add -b <module-branch> <authorized-path> <base-commit>` if native tooling unavailable and permitted. Do not create worktrees in unsafe/shared arbitrary paths. Commit isolated changes; primary cherry-pick/merge with review. No force pushes, no destructive reset, no shared production secrets in agent packets. Verify dependency schema before merge. If credentials unavailable, finish runnable repo, exact required setup and honestly report deployment blocker. Do not claim URL created without successful deployment.

## 18. Production deployment (direct evaluation launch, M12)

This is the live deployable **evaluation** application with fake payment only, not a commercially operating matchmaking service. Public HTTPS marketing/landing and public email registration without invitation codes; member access requires email verification, adult eligibility and consent. Owner must provide authorized Supabase, GitHub and hosting access. No spending by default. Prefer Supabase free tier plus a host whose free plan permits this specific hiring evaluation; verify terms, quotas and current limits (Vercel Hobby is personal/non-commercial; don't assume corporate evaluation use qualifies). If not eligible, use authorized free Cloudflare Workers/OpenNext configuration after verifying compatibility, or approved existing Node host. Do not promise free forever. Include standard Node `npm run build && npm run start` and optional Docker instructions. Avoid depending on paid APIs. Actual host choice recorded in `docs/DEPLOYMENT.md`. References: [Next.js deployment](https://nextjs.org/docs/app/guides/deploying-to-platforms), [Supabase production checklist](https://supabase.com/docs/guides/security/production-checklist), [OpenNext Cloudflare](https://opennext.js.org/cloudflare/get-started). Use official current commands and account permissions; no fabricated URLs.

Required `.env.example` (actual secrets stored in host/local ignored env):

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
APP_BASE_URL=
APP_MODE=evaluation
PAYMENT_MODE=demo
ALLOW_REAL_PAYMENTS=false
ALLOW_LIVE_SIGNUPS=true
SUPPORT_EMAIL=
JOB_SECRET=
# Auth/provider-specific variables as required by actual starter; no real values.
```

Server validate configuration; only public key/URL exposed; never ship service role. Use HTTPS auth redirect URLs, site URL, required email verification and actually configured confirmation/recovery delivery, restrict allowed origin, secure cookies. Public registration must not depend on an invitation or enable real payments; `ALLOW_LIVE_SIGNUPS=true` permits email signup while `PAYMENT_MODE=demo` and `ALLOW_REAL_PAYMENTS=false` remain independent. Apply Supabase migrations via official CLI (`supabase link`, `supabase db push` when authorized) or reviewed SQL migration workflow; no DB reset on remote. Enable necessary private Realtime policies/publications and private storage bucket. Generate DB types. Seed script idempotent, fail if not evaluation mode/cohort, explicitly fictional identities, no real contact data, random strong passwords, print credentials to private owner output only. At least 25 synthetic profiles in selected city/regions, balanced enough to yield eligible mutual candidates under actual preferences, with diverse scenarios, active timestamps and entitlements; never fake claimed human activity. Make 2–4 named evaluators with login credentials, one paid member A, one paid B, one fresh/free account, one incompatible/no-supply case, one moderator; seed A/B compatible but not connected for fresh mutual match; optional additional established connection for direct game demo. Use actual Auth admin API confirmed fictional accounts; new public signup must work without a seeded invitation. Include realistic data through same feature definitions and evidence services, not manually fabricated scoring results; 30+ consenting synthetic research records for aggregate dashboard if needed, separate cohort from dating supply. Demo checkout actual DB state. Seed images original abstract avatars. No real emails to fictional recipients. Seed can be re-run safely without deleting evaluator changes; explicit reset only own demo fixture on owner authorization.

Create GitHub repo and push actual source with `.gitignore` (env, credentials, logs, generated private demo file), README installation/architecture/rationale, migrations, license notices, setup, known limitations. Follow host deployment CLI or GitHub integration; set environment securely; deploy production directly; verify actual HTTPS URL and no broken routes. Record deployment revision and exact commands in docs. Prepare `docs/SUBMISSION.md`: live URL, repository URL, private evaluator login handoff instructions, walkthrough, rationale, tech/reuse, business/monetization, data privacy and known constraints. Google form not provided: no invented link. Owner submits actual credentials via form privately. No credentials in public repo. If external host/free plan unavailable, explicitly report blocker and working local instructions; never imply deployed. Real public launch later requires approved payments, legal review, moderation staffing, age verification and opt-in acquisition. No need to implement these commercial systems for assignment.

### 18.1 Minimum production gates, not separate test phase

Run `npm ci`, content validation, typecheck/lint as configured, `npm run build`; fix failures. Verify no service-role key in client or committed secrets. Apply migrations; verify RLS and actual remote auth. Two separate browser sessions execute registration -> assessment -> reflection -> honest supply -> demo checkout -> discovery -> mutual match -> game independent submit/reveal -> WHY/chat -> refresh/resume -> qualify/credit accounting. Third session verifies no access to others' private data, no pre-reveal answer access, direct free member discovery denial, blocked connection denial, cross-cohort denial, and demo pay double click no duplicate grants. Verify report/admin and deletion/export controls on disposable demo account. Check PWA manifest/service worker on HTTPS, installability where browser supports, mobile/desktop layout and no private cache. No extensive unit/integration suite or separate predeployment environment; add targeted invariants only where necessary to prevent data corruption. These smoke gates are non-negotiable for live delivery. Record actual results and unresolved blockers, never invent passes.

## 19. Business and future scaling (document, do not overbuild)

Launch hypothesis: young adults seeking committed relationships, especially early-career professionals, initial local city with sufficient mutual supply. Free self-discovery creates value before membership. Open email registration with opt-in acquisition, referral after positive exits, trusted local communities/campus alumni only with permission, clear marketing about serious intent; referrals must not become a signup invitation requirement. eLitmus audience is distribution hypothesis, not data access or consent; no contacting or importing existing candidates until separately lawful opt-in. Start by measuring local active reciprocal availability, paid conversion, qualified intro delivery, cost per delivered intro, waitlist conversion, positive exits vs unknown, safety reports and satisfaction. One-time payment tiers increase with proven service and brand; sample ₹299 founding, ₹599 initial, ₹999 established, future ₹1999+ only validated. No guarantee that payment filters sincerity. No subscriptions, boosts or monetizing attention. Unit economics: revenue = paying users * package price, net contribution after actual verification/moderation/infra/acquisition/refund/taxes. No fabricated forecast or claimed traction. Research reports optional second revenue stream after enough consenting sample and privacy review; no individual sale. Document pricing/assumptions and privacy trade-offs in rationale.

Scalability: modular monolith with indexed shortlists, cursor pagination, bounded candidate scoring, materialized current feature state, versioned cache invalidation, idempotent jobs and per-user rate limits. Scale based on actual DB query latency, connection count, job backlog, storage and realtime limits, not arbitrary million-user claim. P1: job worker/queue, improved accessibility and internationalization, optional web push, more question/game content, better media moderation, adaptive information gain calibration. P2: independently approved real payment adapter, genuine identity/age checks, legal/commercial launch, independent privacy-preserving research releases, reliability SLOs/backups, partition hot message/event tables when needed, separate scoring worker if load justifies, scientifically validate features through consented outcomes, optional vector candidate retrieval followed by exact safe re-rank. Never train on private messages or sensitive profiles without appropriate consent and safeguards; do not use black-box personality labels. All future improvements are optional and must not block P0 delivery.

## 20. Master implementation checklist (copy to docs/FEATURE_CHECKLIST.md)

Primary must mark `[x]` only after implemented and observed; for every item provide module, file/route, evidence or actual smoke result, and explicit limitation if any. These are acceptance requirements, not just a backlog. No “done” on placeholder UI. P0 must all pass or final output names missing items. P1/P2 not part of mandatory submission.

### Product, UX, PWA
- [ ] P01 Original product and coherent intentional-dating landing, how it works, pricing, FAQ, safety, legal; no clone or fake success claims.
- [ ] P02 Free auth, self-discovery, reflection before activation; paid-gated real network.
- [ ] P03 Mobile-first card UI with responsive desktop, consistent design tokens, keyboard and reduced-motion support, loading/empty/error/offline states.
- [ ] P04 PWA manifest, icons, standalone, install path, HTTPS service worker, generic offline fallback and no private caching.
- [ ] P05 No infinite swipes, boost, auto-renew, fake likes or popularity leaderboard; original assets and brand config.

### Identity, assessment, model
- [ ] A01 Public email registration without invitation codes, verified email, real persisted auth/session/logout, adult eligibility and required consent; synthetic test profiles never represented as genuine members.
- [ ] A02 Basic user profile, explicit mutual dating preferences, region, relationship intention and non-negotiables; public/private separation.
- [ ] A03 Full 8-domain, 40-dimension, 240-key typed registry with purpose/sensitivity/comparator metadata.
- [ ] A04 At least 120 distinct original scenario/direct questions across all chapters, every scoreable/gating feature has elicitation path, coverage report.
- [ ] A05 Adaptive graph actually branches, answers provide multi-feature evidence where appropriate, next selection based on gaps; quick formats and square cards.
- [ ] A06 Save/resume/back/edit/skip/not sure, versioned answers, invalidated branches recompute, no long mandatory written answers.
- [ ] A07 Separate position, importance, own flexibility, partner acceptance, certainty, context/timeline, evidence strength, explicit boundaries.
- [ ] A08 Evidence aggregation handles unknown/conflict/typed categories and user correction precedence; no forced label or sensitive proxy inference.
- [ ] A09 User-facing private neutral reflection with own evidence, confirm/correct/remove and optional clarification, editable sharing controls.
- [ ] A10 Optional chapters recommended based on information gaps; more responses improve evidence, not guaranteed scores; first useful reflection in short onboarding.

### Matching and monetization
- [ ] M01 Hard reciprocal eligibility, explicit boundaries, block/suspension/cohort and activity/capacity enforcement.
- [ ] M02 Mutual directional scoring, feature comparators, confidence/coverage separation, contextual interaction rules and practical feasibility.
- [ ] M03 Explainable safe reason cards, unknowns and topics, no private information leakage or false accuracy.
- [ ] M04 Honest prepayment regional supply bin from genuinely eligible activated candidates; no free/inactive/unavailable counts; no payment when insufficient supply.
- [ ] M05 Waiting list and recheck before activation, clear no implied interest language, no curiosity paywall.
- [ ] M06 Curated 3–5 candidate hybrid batch, user interest/pass, independent reciprocal consent, bounded fairness/exposure, no infinite feed.
- [ ] B01 One-time plan persisted and versioned, no subscription, default ₹599/5 qualified intros (configurable).
- [ ] B02 Dedicated simulated payment page with clear click-to-pay button, no actual gateway/credentials, real order and demo payment record.
- [ ] B03 Server-side price, owner eligibility, transaction and idempotent grant; repeat click/refresh no duplicate entitlement.
- [ ] B04 Transactional credit ledger, atomic pair reservation, release/consume/restore, nonnegative balances, protection from fraud/inactivity.
- [ ] B05 Independent qualified intro confirmation, no mandatory game, free existing chat after credits exhausted; transparent simulated refund/credit terms.

### Connection, personalized games and chat
- [ ] C01 Mutual interest creates exactly one persisted connection and two reservations with active capacity limit.
- [ ] C02 User can close/pause/focus/resume/exit without forced engagement; inactivity unknown; explicit outcome feedback.
- [ ] G01 Six working reusable mechanics, >=24 original scene templates, pair-specific selection and variation across matches.
- [ ] G02 Common ground/complementarity/manageable difference topics; both consent to sensitive/deeper topics; no private inference disclosure.
- [ ] G03 Actual game invitation, decline/skip, asynchronous state, independent answers, transactional simultaneous reveal; no early answer leak.
- [ ] G04 Branches based on both choices, optional WHY explanation and followup; transitions to natural chat; no agreement points or pressure.
- [ ] G05 Activities and Discoveries tabs with persisted mutually shared data, no automatic individual profile changes.
- [ ] H01 Real messages persisted, authorized participants, pagination, retry/deduplication, realtime or reliable polling, cross-device refresh.
- [ ] H02 Real in-app notifications, scoped media, no sensitive content in notification payloads, no private cache.

### Trust, privacy, business, deployment
- [ ] T01 Real block/report and moderation queue with authorized, audited actions; block stops discovery/send/game immediately.
- [ ] T02 Adult attestation and clear verification limits, safe meeting guidance, support, evaluation isolation and no real payment.
- [ ] T03 Required/versioned consent, optional sensitive packs, separate opt-in research, withdraw without service penalty.
- [ ] T04 User correction/export/deletion actual workflows, retention and minimal audit; no private chat research export.
- [ ] T05 RLS and server authorization, secrets server-only, request validation, rate limits, safe storage, no cross-account/cohort leaks.
- [ ] R01 Safe aggregate-only synthetic research dashboard, minimum group/complement, suppression, no raw data export or recruiter sharing.
- [ ] R02 Honest success metrics, separate unknown/dissatisfied exits, acquisition/one-time pricing/research rationale documented.
- [ ] D01 Modular source, generated work packets and actual subagent handoff reports; original content and reuse license register.
- [ ] D02 Versioned migrations, idempotent fictional seed, evaluator accounts with both sides and no-supply case; credentials private.
- [ ] D03 Minimal build and live smoke gates passed; no standalone staging or excessive test phase.
- [ ] D04 Real public HTTPS deployed evaluation URL and PWA, actual source pushed to GitHub, README run instructions.
- [ ] D05 Submission-ready details including URLs, login instructions, feature evidence, assumptions, limitations and original brief alignment; no fabricated form or deployment.

## 21. References and decisions for the evaluator

Use these as design inspiration, not claims that this product is validated. Relationship science: [Joel et al. 2020, relationship quality predictors](https://doi.org/10.1073/pnas.1917036117); [Aron et al. 1997, experimental interpersonal closeness](https://doi.org/10.1177/0146167297234003); [Huang et al. 2017, question asking and liking](https://doi.org/10.1037/pspi0000097). Existing compatibility-based dating and curated matchmaking are not new; originality is the integration of outcome-oriented upfront membership, multidimensional adaptive self-discovery with user corrections, mutual feasibility and personalized WHY games. Do not claim attraction or long-term success can be predicted accurately. Research sources are not copied into question content. Reuse and current versions documented in section 2, third-party notices and lockfile. All thresholds, prices, names, question/game counts, host selection, retention defaults, synthetic population size and scoring weights are provisional implementation choices, not founder-mandated scientific or commercial facts. The founder explicitly approved hybrid discovery, adaptive multi-parameter fun questions, neutral user reflections, pair-specific games focused on WHY, free assessment then paid entry, and simulated checkout only. Preserve these decisions. Public email registration without invitation codes is owner-approved; require verified email, adult eligibility and consent. Synthetic users must not be presented as genuine dating supply; real commercialization requires separate authorization and readiness.

## 22. Final instruction to the build agent

Start implementation now. Do not just return an architecture description, a scaffold, a mockup or a list of future work. Create the module Markdown files, delegate independent work, integrate, deploy to an authorized live host, and finish the checklist. Use synthetic users and demo payment only. If the owner needs to provide essential credentials, give the exact missing item and complete every other possible task. Report actual results, not hypothetical success. Keep the codebase maintainable, modular and scalable, and the user experience playful, truthful and privacy-respecting.
