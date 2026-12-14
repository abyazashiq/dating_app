# Assessment progress bar — 2026-12-14

## Requirements before implementation
- Owner wants a top progress bar so a long assessment feels navigable.
- Show saved, active explored prompts (answers or explicit skips), not timer-based
  fabricated completion. Opening-path progress is distinct from matching readiness;
  chapter progress follows currently applicable questions and may change with branches.
- Keep progress visible while scrolling; show honest loading/saving/error activity.
  Do not advance counts on failed or unconfirmed saves, edits or repeated clicks.
- Provide accessible progress labels/values, reduced-motion support and mobile
  layout. Remind members they can pause and return.
- Keep assessment content, required readiness, privacy and persistence unchanged.

## Verification
Implemented sticky opening/chapter progress, confirmed explored counts, distinct
loading/saving/error activity and pause/reflection link. Opening goal uses the
existing 18-prompt core path; no content/readiness/network contract changes.
Pure count/skip/dedup/completion/chapter-consent tests pass. Production build,
sequential typecheck, lint/content/docs/host checks pass.
Local production browser at 320/390/1280 verifies accessible progress values,
no overflow, sticky positioning, zero advancement during an interrupted/in-flight
save, exactly one after confirmed retry and restoration after reload. Screenshot
reviewed at 390px. All assessment writes were intercepted synthetic responses;
no real member answers/profile saves occurred. Actual owner read/no-store/
anonymous-denial checks and account/profile/checkout regressions also pass.
Source `bef4a78` deployed as `4a1AvLUtM8mBPRuE65JZrQ17nJ1g`, aliased to
https://common-ground-evaluation.vercel.app. The same mounted progress/failed-save/
in-flight/confirmed-retry/reload/sticky/mobile checks pass on HTTPS. Actual owner
read/anonymous denial/no-store checks pass; observed read samples 380/596/275 ms,
not a full-answer-write or latency guarantee. No real member answers changed.
