# Decisions

## D001 — Preserve supplied master (2026-12-11)
Keep `ReadMeSetupCodebase.md` as authority rather than duplicate/rename its contents.
Linked work packets and evidence documents prevent diverging copies.

## D002 — Isolated parallel implementation
Use installed OpenCode v2.5.1 subagent tooling and Git worktrees. Limit initial
implementation concurrency to four. Primary reviews and integrates commits.

## D003 — Deployment truth
No external account authorization detected yet. Continue local implementation;
request authorized Supabase/GitHub/host setup, never invent deployed URLs.

## D004 — Stable Webpack build on Windows worktrees
Next's default Turbopack rejects the shared dependency junction used in isolated
worktrees. Use supported `next dev --webpack` / `next build --webpack` rather than
experimental toolchain changes or multiple costly dependency copies.
