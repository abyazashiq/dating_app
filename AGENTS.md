# Common Ground build instructions

## Authority and read order
1. `ReadMeSetupCodebase.md` is the unchanged controlling product specification.
2. `docs/README.md` maps the implementation documentation.
3. `docs/CONTRACTS.md` and `docs/SCHEMA.md` freeze integration seams.
4. Read the assigned `docs/modules/` packet and relevant master sections.
5. Update only your own `docs/progress/Mxx.md`; primary integrates shared docs.

## Safety and ownership
- Public email registration is permitted; invitation codes are not required.
- Require adult eligibility, consent and email verification.
- Payments remain simulated; no real payment gateway.
- Never invent deployment, tests, availability, identity verification, or completion.
- No secrets or evaluation passwords in Git or public documentation.
- Primary owns root configuration, shared contracts, migration integration, and layouts.
- Work in assigned isolated Git worktree; never edit another worktree.
- Commit your own changes and report commit hash; do not merge or deploy independently.
- No destructive resets, remote DB resets, paid resources, or real payment gateways.
- Domain code imports other modules through public index interfaces, never internals.
- SQL transactions own concurrent money/credit, connection, and reveal invariants.
- All private responses no-store. Enforce authorization server-side and with RLS.

## Documentation upkeep
Record implementation evidence and limitations in progress reports. Record discovered
mistakes with cause, fix, and prevention in `docs/LESSONS.md` (request primary update
if working in parallel). Do not change the master to conceal an implementation gap.
No checkbox is complete until observed. Keep architecture decisions in DECISIONS.

## Commands
Use npm with one package-lock. Run typecheck, lint, content validation and production
build before handoff. Final scripts are documented in package.json and README.
Also run `npm run validate:docs` and `npm run check:host-limits`. Keep Next build
and standalone typecheck sequential because they share generated `.next/types`.
Current work lives in `docs/REMAINING_WORK.md`; historical progress blockers must
be checked against the integrated source before repeating already completed work.
After changing comparator/authorization semantics, version every cached decision
and check media/notification/game authorization, not only discovery endpoints.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
