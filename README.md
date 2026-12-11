# Common Ground

An evaluation-only intentional-dating PWA: free self-discovery, reciprocal
compatibility, one-time introduction credits, and pair activities about **why**.
All seeded people are fictional. Payment is simulated, not a real gateway.
Adult attestation/email confirmation is **not** identity or age verification.

**Delivery status:** implementation is being integrated. No application URL,
repository URL, applied migration, remote seed, or live smoke pass was observed by
M12. See [deployment](docs/DEPLOYMENT.md), [submission](docs/SUBMISSION.md), and
module [progress reports](docs/progress/). Do not use a starter demo URL as ours.

## Local setup

1. Install Node 24 LTS (see `.nvmrc`) and npm.
2. Run `npm ci` from a normal checkout. One `package-lock.json` is authoritative.
   Do not run it against the shared development `node_modules` junction.
3. Copy `.env.example` to an ignored `.env.local`; configure your authorized
   Supabase project and application URL privately. Keep `APP_MODE=evaluation`,
   `PAYMENT_MODE=demo`, `ALLOW_REAL_PAYMENTS=false`, `ALLOW_LIVE_SIGNUPS=false`.
   Never use a service-role key in a `NEXT_PUBLIC_*` variable.
4. Have the primary review/integrate migrations under `supabase/migrations` in
   filename order, including cross-module integration migrations, then apply them
   using the authorized Supabase workflow. Never remote-reset the database.
5. Run `npm run dev` and open `http://localhost:3000`.

Existing commands:

```sh
npm run typecheck
npm run lint
npm run build
npm run start
```

Validate the actual assessment bank with
`npm exec -- tsx src/modules/assessment/validate.ts`. A normal Node production host runs
`npm ci`, `npm run build`, then `npm run start` with securely configured env.

## Fictional evaluation seed

Owner-only; requires applied identity/membership migrations and an actual
`SUPABASE_SERVICE_ROLE_KEY`. The script **does not load any env file**. Inject the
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
default. No optional module configuration is required. Remote execution remains
unobserved until owner credentials are supplied.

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
are fabricated. Primary owns the runtime adapter that derives real matching
projections from these persisted states; it must be integrated before discovery
can serve A/B. Compatibility is not proven solely by a seed plan.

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
