# Common Ground

An evaluation-only intentional-dating PWA: free self-discovery, reciprocal
compatibility, one-time introduction credits, and pair activities about **why**.
All seeded people are fictional. Payment is simulated, not a real gateway.
Adult attestation/email confirmation is **not** identity or age verification.

Public email signup no longer requires an invitation. Email verification, adult
eligibility and required consent still gate member access. Existing synthetic
test profiles/data have not been deleted; payment remains simulated.
See `docs/PUBLIC_SIGNUP.md` for rollout evidence and email-delivery limits.

**Live evaluation: https://common-ground-evaluation.vercel.app — final acceptance incomplete.** Integrated source
includes 240 registry keys, version-aware authored questions, six mechanics/24 scenes,
SQL-backed membership/connections/chat, privacy/moderation/research and private
profile media. Clean install, production build, local database invariants and
public mobile/desktop/dark browser checks have passed.

Modern credentials/support are privately configured; 33 hosted migrations are
applied, with RLS on all 62 public tables. Original/additive assessment/research
seed completed. Actual HTTPS checks pass independent A/B login, sufficient supply,
reciprocal discovery and authorization denials; A/B remain fresh and unconnected.
Separately journaled disposable fixtures verified declaration save/races, private
provider media, export and actual Auth/Storage deletion without altering A/B.
Public mobile/desktop/dark/SW/offline/no-private-cache checks also pass.
Source was pushed and deployed on authorized Vercel Hobby/Node24.
The live disposable demo-checkout → connection → six mechanics/reveal/WHY →
chat/reload → exactly-once qualification flow now passes, as do audited moderation
and interrupted-deletion admin retry recovery. A real game HTTP-adapter defect
found by that check was fixed and redeployed. See [live checks](docs/LIVE_FLOW_CHECKS.md)
for scope. Email delivery, manual install, extended edge-case checks and two
notice gaps/copied-source provenance remain; human review is owner-excluded.
Credentials exist only in ignored private journals, never this document.
See the [master/source audit](docs/COMPLETION_AUDIT.md) for actual implementation
gaps, distinct from missing verification.
See the [completion queue](docs/REMAINING_WORK.md),
[verification](docs/VERIFICATION.md),
[checklist](docs/FEATURE_CHECKLIST.md), [deployment](docs/DEPLOYMENT.md), and
[submission](docs/SUBMISSION.md).

## Local setup

1. Install Node 24 LTS (see `.nvmrc`) and npm.
2. Run `npm ci` from a normal checkout. One `package-lock.json` is authoritative.
   Do not run it against the shared development `node_modules` junction.
3. Copy `.env.example` to an ignored `.env.local`; configure your authorized
   Supabase project and application URL privately. Keep `APP_MODE=evaluation`,
   `PAYMENT_MODE=demo`, `ALLOW_REAL_PAYMENTS=false`, `ALLOW_LIVE_SIGNUPS=false`.
   Use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…` for public clients
   and `SUPABASE_SECRET_KEY=sb_secret_…` for the server. Never put a secret key in
   a `NEXT_PUBLIC_*` variable. Legacy JWT API keys are not used.
4. Have the primary review/integrate migrations under `supabase/migrations` in
   filename order, including cross-module integration migrations, then apply them
   using the authorized Supabase workflow. Never remote-reset the database.
5. Run `npm run dev` and open `http://localhost:3000`.

Without Supabase configuration, `npm ci` followed by `npm run dev` opens the public
experience. Private APIs return an explicit 503; they cannot perform the dating
journey until the managed backend is configured and migrations are applied.
Configured services validate evaluation/demo flags at startup and require HTTPS
for non-loopback application URLs.

Existing commands:

```sh
npm run typecheck
npm run lint
npm run build
npm run start
npm run validate:content
npm run validate:docs
npm run check:host-limits
npm run check:seed
npm run smoke:scoring
npm run smoke:typed-matching
npm run smoke:content-flow
npm run smoke:db
npm run smoke:communication
npm run smoke:games
npm run smoke:rights
```

`smoke:db` uses disposable in-memory PostgreSQL, never your hosted database.
`npm run check:auth-inputs` checks local date/password guidance.
`npm run smoke:auth-ux` checks mounted account forms; opt-in
`SMOKE_AUTHENTICATED_UX=true` adds real member login/read-only profile checks and
mocked checkout presentation. It never saves a profile, creates an account or
submits a real checkout. See `docs/AUTH_UX_IMPROVEMENTS.md` for scope.
Owner-only `npm run smoke:hosted-auth` uses the ignored completed seed journal
against a running production app and the actual Supabase project. Inject
`.env.local` into the process privately, set `SMOKE_BASE_URL` to that local app
or the exact assigned production HTTPS origin,
and configure Playwright Chromium. It verifies independent logins, supply,
recommendations, session persistence and denial; it refreshes matching/allocation
but does not express interests, spend credits or prove full HTTPS acceptance.
Set `SMOKE_OWN_DATA=true` to additionally exercise read-only mounted declarations,
draft discard, rejected unsafe writes and own export. This records one real export
request and is subject to export rate limits; no private export is printed/saved.
The separate `scripts/smoke-hosted-private.ts` is an explicitly confirmed, one-shot
disposable test, not an evaluator seed/replay: see `docs/VERIFICATION.md`.
Public browser smoke is `npm run smoke:browser` after starting the app and installing
Playwright Chromium (`npx playwright install chromium`). `SMOKE_BASE_URL` and
`PLAYWRIGHT_BROWSERS_PATH` may override the URL/browser location. Windows scripted
port flags can use `node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3000`.
A normal Node production host runs
`npm ci`, `npm run build`, then `npm run start` with securely configured env.

## Fictional evaluation seed

Owner-only; requires applied identity/membership migrations and an actual
`SUPABASE_SECRET_KEY` (`sb_secret_…`). The script **does not load any env file**. Inject the
required `.env.example` values securely into the shell process; do not paste
secret-valued commands into shared history or logs. Additionally set:

```text
SEED_CONFIRM=fictional-evaluation-only
```

Then, from the repository root:

```sh
npm exec -- tsx scripts/seed.ts
```

It uses the actual Auth admin API, confirmed `example.invalid` accounts (no email
delivery), random 240-bit passwords and an invitation SHA-256 hash. DOB, explicit
adult attestation and policy versions are supplied to the real identity trigger.
Plain invitation/DOB metadata is stripped by that trigger.

Private credentials and the resumable journal live in
`private/evaluation.credentials.json`, covered by `.gitignore`. Never upload,
commit, print, or publish this file. POSIX permissions are restricted by the
script; on Windows the owner must restrict the `private` directory ACL to their
account before running. Preserve the journal across runs: it prevents password
rotation, account recreation, and overwriting evaluator progress. Do not run two
hosts against the same seed namespace. A local exclusive lock blocks concurrent
runs; after a crash the owner must verify no seed is running before removing
**only** `private/seed.lock`. No automatic reset or expiry extension is performed.

Fixture keys:

| Key | Initial purpose |
|---|---|
| `member-a`, `member-b` | Named Aster/Birch; paid fixtures with mutually acceptable age, city, gender and intent; **not connected** |
| `community-3` … `community-25` | Remaining paid fictional Bengaluru community |
| `free` | Confirmed fresh Auth account, no onboarding profile/evidence/membership; test onboarding and real demo checkout |
| `no-supply` | Kolkata-only preferences; no membership, separate regional supply case |
| `moderator` | Moderator role, no paid discovery entitlement |
| `supply-1` … `supply-6` | Additive fictional paid support fixtures with real compatible assessment paths; fixes actual-content supply without changing A/B or lowering product thresholds |

Paid fixtures receive uniquely keyed **bootstrap** memberships/ledger grants with
no order/payment receipt. This avoids circular “payment needs existing active
supply” initialization; it does not bypass or prove the checkout flow. Free-user
checkout must create its own persisted order/payment transaction. Inserts ignore
existing fixtures, completed initialization is skipped, and deleted Auth accounts
are not recreated. No timestamps, profile edits, passwords, balances, closed
connections, consumed credits or revoked memberships are refreshed on rerun.
Run only in an owner-controlled setup window before evaluators enter; the
bootstrap is resumable but not one SQL transaction spanning Auth and ledger.

### Actual assessment and research adapters

The CLI now runs `scripts/seed-assessment.ts` and `scripts/seed-research.ts` by
default. No optional module configuration is required. The first remote run was
interrupted; preserve its private journal and resume safely as recorded in
`docs/HOSTED_SETUP.md`. Complete remote verification is not yet claimed.

The first provider-browser supply check found the original A/B story qualified
only one partner despite 25 paid fixtures. The additive six-fixture expansion uses
real Auth/assessment/credit bootstrap, not injected scores or altered evaluator
answers. Existing credentials/data stay intact. Offline checks now require >=5
actually threshold-eligible practical candidates for **both** evaluator accounts.

Assessment plans cover the applicable original non-sensitive question bank using
the public graph/eligibility functions, real option effects and evidence derivation.
Authored fictional partner-acceptance declarations are stored as actual corrections;
settled direct essentials are explicitly confirmed. Optional sensitive topics have
no consent and stay unanswered. Own flexibility/importance/certainty remain unknown
unless elicited; they are not inferred from choices.

Each actual answer/correction is persisted via service-role `commit_assessment`,
which versions raw response/correction history, evidence, states and the session
transactionally. Profile version starts at 1 after onboarding and advances on every
commit. Persisted states are compared against the public pure aggregator and real
readiness function. Reruns resume only an exact deterministic snapshot/operation
prefix at the expected account version. Edited/unavailable fixtures are preserved
and reported incomplete, never overwritten. `free` and `moderator` get no assessment.

Research migration `20261211100000_research.sql` already inserts **120** isolated
fictional consented rows (80/40), without Auth-user IDs. Seed does not insert,
reset or manufacture another cohort. It signs in as the seeded moderator using
the public key, calls actor-guarded `research_release` / `research_dashboard`,
checks the approved aggregate total and group/complement suppression contract,
then signs out **only** that temporary session. No dating account research consent
is granted. A suppressed/changed release is preserved and can report incomplete;
the 24-hour release policy is not bypassed. Aggregate verification is not raw
research access or proof of anonymity.

No scores, matching-readiness cache, recommendations, interests, games or messages
are fabricated by seed. The integrated server-only runtime adapter derives real
matching projections from these persisted states during availability, checkout
and discovery refresh. SQL rechecks both profile versions and current eligibility.
Compatibility is not proven solely by an offline seed plan.
A/B's specific declared acceptance makes their real-content fit stand out in the
curated set; no recommendation or score is inserted to force an evaluator match.

`scripts/seed.ts` reexports `seedAssessmentFixtures` / `seedResearchFixtures` and
exports `runSeed`, `SeedContext`, `SeedIntegration`. For reviewed custom adapters,
import `runSeed({ assessment, research })` from a TS runner or optionally override:

```text
SEED_ASSESSMENT_MODULE=./scripts/seed-assessment.ts
SEED_RESEARCH_MODULE=./scripts/seed-research.ts
```

Those files exist and export the named functions, returning
`Promise<{ complete: boolean; detail: string }>`. Context contains service-role
`client`, optional moderator-authenticated `researchClient`, immutable `namespace`
and `{ key, userId, scenario, cityId, gender }[]`, never passwords. The runner
provides `researchClient` only during research verification.
Completed adapters are journaled and not replayed; incomplete adapters safely
resume. Exit 2 means preserved/conflicting fixtures or incomplete verification;
exit 1 means stopped/error. Do not use seed as an evaluator reset.

## Architecture and safety

Next.js App Router + React/TypeScript, Tailwind/shadcn primitives, Supabase
Auth/Postgres and persisted private domain services. See
[contracts](docs/CONTRACTS.md), [schema](docs/SCHEMA.md), and the unchanged
[master specification](ReadMeSetupCodebase.md). SQL owns concurrent payment,
credit, connection and reveal transitions; clients cannot confer entitlement.
Private responses must be no-store; the PWA must not cache sessions or personal
data. Evaluation and live/research cohorts must not mix.

## Originality, reuse and limitations

Original product workflow/content is combined with open-source infrastructure,
not a copied dating application. AI assistance was used in development, including
M12 by OpenAI GPT-6.1 Sol through OpenCode; there is no runtime LLM requirement.
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) records the exact locked package
versions, installed license texts, copied-source provenance gaps and AI assistance.
Regenerate it after dependency integration:

```sh
npm exec -- tsx scripts/generate-notices.ts
```

Offline fixture derivation/seed-guard check (no Auth/database access):

```sh
npm exec -- tsx scripts/check-seed.ts
```

No claim of clinical validation, genuine dating supply, verified humans, traction,
successful relationships, production readiness, or completed live security
checks is made. [Product rationale](docs/PRODUCT_RATIONALE.md) describes
acquisition, pricing, privacy and future commercialization boundaries.

The completion wave adds typed set/range/date/ranking controls, private outgoing
interest withdrawal, optimistic chat/catch-up, a separate public-profile preview,
unified consent and restricted-account privacy rights. See the authoritative
[content inventory](docs/FEATURE_COVERAGE.md), [queue](docs/REMAINING_WORK.md) and
[verification](docs/VERIFICATION.md) for exact scope and observed evidence.
Broader conditional arrangements, authenticated browser/usability checks, official
provider-generated DB types and hosted acceptance remain pending. Unknown uploads
may block deletion until operator-verified cleanup; no timeout proves erasure.
No deployment or completed P0 submission is claimed.
