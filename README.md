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

Content validation is a separate assessment-owner integration gate; no passing
command is claimed until that script exists. A normal Node production host runs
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

### Assessment and research integration seams

These are **blocked**, not fabricated. Until the actual assessment adapter is
integrated, there are no seeded answers/evidence/readiness/scores and no guarantee
that discovery can serve A/B. No recommendations, interests, games or messages
are manually fabricated. Real scoring must establish compatible suggestions.

`scripts/seed.ts` exports `runSeed`, `SeedContext`, `SeedIntegration`,
`seedAssessmentFixtures` and `seedResearchFixtures`. The default integrations
report incomplete without writes. Either import `runSeed({ assessment, research })`
from an owner-controlled TS runner, or set these optional process variables to
reviewed local module paths:

```text
SEED_ASSESSMENT_MODULE=./scripts/seed-assessment.ts
SEED_RESEARCH_MODULE=./scripts/seed-research.ts
```

Those paths are **proposed integration modules, not existing files**. They must
respectively export `seedAssessmentFixtures(context)` and
`seedResearchFixtures(context)`, each returning
`Promise<{ complete: boolean; detail: string }>`. Context contains the admin
client, immutable namespace and `{ key, userId, scenario, cityId, gender }[]`,
never passwords. Assessment must submit actual versioned original content through
its public evidence service, skip `free`, preserve edited/deleted answers, then
refresh real matching projections through matching's public interface. Research
owns an isolated cohort of at least 60 records, synthetic consent provenance and
suppression examples; do not create dating accounts or grant those records supply.
Adapters need immutable per-step keys and resumability. Completed adapters are
not replayed, incomplete adapters may be retried. CLI exit 2 means identity
bootstrap completed but integrations remain blocked; exit 1 means stopped/error.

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

Offline seed-guard check (no Auth/database access, not content validation):

```sh
npm exec -- tsx scripts/check-seed.ts
```

No claim of clinical validation, genuine dating supply, verified humans, traction,
successful relationships, production readiness, or completed live security
checks is made. [Product rationale](docs/PRODUCT_RATIONALE.md) describes
acquisition, pricing, privacy and future commercialization boundaries.
