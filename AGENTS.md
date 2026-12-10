# Common Ground build instructions

## Authority and read order
1. `ReadMeSetupCodebase.md` is the unchanged controlling product specification.
2. `docs/README.md` maps the implementation documentation.
3. `docs/CONTRACTS.md` and `docs/SCHEMA.md` freeze integration seams.
4. Read the assigned `docs/modules/` packet and relevant master sections.
5. Update only your own `docs/progress/Mxx.md`; primary integrates shared docs.

## Safety and ownership
- Evaluation only; fictional accounts; invite-gated; demo payment only.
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
