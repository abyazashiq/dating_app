# Deployment and verification

## Observed status (M12, 2026-12-11)

- Worktree: `D:\Link_from_C\dating_app\.worktrees\seed`, branch `module/seed`.
- No credentials were available to M12; `.env.local` secrets were not read.
- No remote migration, seed, Auth login, hosting deployment, GitHub push or
  HTTPS journey was performed. No verified host/repository/application URL.
- Local command evidence and integration blockers: `progress/M12.md`.
- Deployment revision, host, region, provider tier/terms check: **not available**.

This is a runbook, not deployment evidence. The primary/owner must replace the
unobserved entries with actual command, timestamp, revision and redacted result.

## Owner-authorized launch procedure

1. Integrate all module commits and additive migrations. Review RLS, trigger
   metadata, grants, RPC search paths, credit/reveal invariants and cohort fences.
2. Choose an authorized host without paid resources. Check current free-plan terms
   for this hiring evaluation; do not assume Vercel Hobby permits it. Node 24
   with `npm run build` / `npm run start` is the baseline; OpenNext/Cloudflare
   requires separate compatibility verification, not an installed adapter claim.
3. Configure `.env.example` variables securely on host/Supabase. Evaluation/demo
   flags remain enforced. Validate the service role is server-only, actual support
   contact exists, job secret is random and never public. Never include secrets
   or seed credentials in build output/artifacts/repository.
4. Configure Supabase Site URL and precise HTTPS auth callbacks/recovery redirects;
   no wildcard untrusted redirects. Confirm actual email policies. Seed uses
   confirmed `example.invalid` Auth accounts without sending mail. New user
   confirmation/recovery is not claimed to work without observed mail setup.
5. Apply migrations in reviewed order using authorized Supabase CLI
   `supabase link --project-ref <authorized-project-ref>` and
   `supabase db push`, or an approved migration runner. Never remote `db reset`.
   Generate types through the primary's chosen workflow. Configure actual private
   storage/realtime policies/publications only when their module migrations exist.
6. Supply process env privately and run the seed command in README in an exclusive
    setup window. Default assessment adapter uses actual graph/evidence and
    `commit_assessment`; research adapter uses a temporary real moderator session
    for the migration-owned 120-record release. Supply the public key as well as
    service role. Exit 2 is not a fully verified seed. Primary must integrate the
    real matching projection adapter; do not grant fake readiness/scores.
7. In a normal non-junction checkout run `npm ci`;
    `npm exec -- tsx src/modules/assessment/validate.ts`;
    `npm exec -- tsx scripts/check-seed.ts`; `npm run typecheck`;
    `npm run lint`; `npm run build`. Record outputs.
   Do not delete/reinstall the shared development `node_modules` junction.
8. Deploy via actual authorized host CLI/integration, record production revision
   and observed HTTPS URL. Push only reviewed source to the actual authorized
   GitHub repository. No deployment or push is authorized by this document alone.
9. Execute all smoke gates below, fix failures, then provide submission details
   and credentials through separate private channels. No form URL was supplied.

## Required live evidence (all currently unobserved)

| Gate | Evidence required |
|---|---|
| A/B two sessions | Independent browser profiles; genuine Auth login; discovery both directions; independent interest; one connection and exactly two reservations |
| New/free account | Invite signup/adult/consent → assessment save/back/resume → reflection correction → honest supply → demo checkout; reload persists; repeated payment grants once |
| No supply | Kolkata-only fixture; assessment complete if required; actual insufficient availability, checkout denied, real waitlist action |
| Games/chat | Independent answers; partner answer unreadable by REST before reveal; both submit/reveal; optional WHY, persisted messages; reload/device resume |
| Credits/lifecycle | Qualification confirmations consume once; end/block releases/restores per policy; paused/expired/exhausted states preserve permitted existing conversation |
| Authorization | Third account denied private profiles/messages/game answers; free discovery denied; cross-cohort/research denied; blocks immediately gate all pair access |
| Trust/privacy | Moderator role enforced; report and audited action; disposable user export/deletion; research withdrawal; no secret in client bundle or Git |
| Research | Migration-owned 120 isolated synthetic records; authorized release/dashboard count and suppression/complement checks; no raw exports or contribution to dating supply |
| PWA | Actual HTTPS manifest/icons, service worker scope, install where supported, offline neutral fallback; no private cache, mobile/desktop/keyboard checks |
| Policies | Fictional/demo and attestation limitations explicit, no real card inputs, prices/refund terms match actual configured plan |

Record only redacted identifiers/results, never passwords, messages, raw private
answers or service-role tokens. Owner hands private credential journal to
evaluators via a secure channel; restrict Windows ACLs as well as Git ignores.

## Recovery and maintenance boundaries

Do not reset a remote database, rotate evaluator passwords, refresh fixture
activity, recreate deleted users or replenish consumed credits to repair a demo.
Investigate failures and apply reviewed additive fixes. Preserve private journal
backups securely. Inspect/remove a stale local seed lock only after confirming
the process is stopped. If credentials expire, request an explicitly authorized
fixture change instead of silently overwriting evaluation state.

References (runbook sources, not proof of provider eligibility):
[Next deployment](https://nextjs.org/docs/app/guides/deploying-to-platforms),
[Supabase production checklist](https://supabase.com/docs/guides/security/production-checklist),
[OpenNext Cloudflare](https://opennext.js.org/cloudflare/get-started).
