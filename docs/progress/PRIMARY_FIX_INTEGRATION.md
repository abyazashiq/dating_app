# Primary audited-fix integration — 2026-12-13

F03 `656704d`, F04 `d9886ff`, F02 `93927df` integrated. Primary wired
bounded private arrangements after account-version snapshots, regenerated hosted
types, added settings link, and applied locally tested migrations 32/33 remotely.
Forward v6 fixes expired relocation windows and UTC-day cache authorization.

Passed: production build then standalone typecheck, lint, full DB smoke,
arrangement pure/SQL, 1,042 incremental oracle transitions/13 SQL commits,
communication two 33-file replays, games, 46 rights assertions.
Hosted Auth browser smoke passes A/B login/supply/reciprocal recommendations and
free/no-supply/cross-user profile denials. Additive seed complete; journal retained.
Read-only security review found no confirmed exploit; correctness review found
expired relocation windows, fixed with explicit date and forward model migration.

See `../FIX_EXECUTION.md` for requirements-first evidence and remaining provider,
license, human-review, release and history-reconciliation limitations. No complete
submission or HTTPS acceptance claimed.
