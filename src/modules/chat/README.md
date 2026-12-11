# Chat and notifications
Private media administration requires server-only `SUPABASE_SECRET_KEY`
(`sb_secret_…`), never a browser key or legacy JWT API key.

Plain text persisted messages; no HTML, presence, external tracking or E2E encryption
claim. API uses authenticated participant RPCs with immediate block/state rechecks.
Client UUID deduplicates retry. Both backward and ascending `(created_at,id)`
cursors return at most 50 messages per request.
Visible-page polling runs every 7 seconds and backs off to 60 seconds on failure;
focus, visibility restoration, reconnect and manual refresh wake the same
single-flight poller. No private browser caches/offline queue.
Notifications contain generic category and opaque connection ID only.

## Optimistic conversation (W10)

Pending and failed bubbles live in memory, keyed by the client UUID. Retry reuses
the same UUID/body. Server history/POST responses reconcile confirmed own echoes;
another sender using the same UUID cannot erase an outgoing draft. Server IDs
deduplicate history, and connection IDs filter every merge. Keyed chat/shared-space
sessions discard old connection state on navigation; switching local activity tabs
keeps the conversation mounted so failed drafts are not lost.

Initial history loads the latest 50; earlier history is explicit backwards paging.
Reconnect/normal polling then drains ascending history after the last successful
history cursor, up to 10 pages/500 messages per tick. A full last page continues on
the next tick. The history cursor is independent of POST responses so a new send
cannot leap over unseen messages. An initially empty history starts from an empty
cursor watermark rather than repeatedly requesting the latest page.

`GET /connections/{id}/messages` accepts either paired `beforeTime,beforeId` or
paired `afterTime,afterId`, never both. SQL rechecks participant/block access.
`get_messages` and `get_messages_after` add the local `is_own` flag; it is not a
client-supplied authorization input. `send_message` timestamps insertion after
canonical account/connection locks, avoiding transaction-start timestamps falling
behind the reconnect cursor. Sender/client uniqueness remains authoritative.

Public client exports: `@/src/modules/chat/ui` exposes `ChatPanel`,
`NotificationList`, `useVisiblePolling`. Server exports remain in `index.ts`,
including `getMessagesAfter(connectionId, afterTime, afterId)`.

Notifications poll the latest 50 owner records, support explicit read/dismiss,
and re-authorize a connection target before navigating. No push/realtime claim.
Drafts do not survive full reload, leaving the connection or browser closure.
Already-rendered message deletions are not synchronized by the append-only
catch-up cursor. No live browser/provider test is claimed here.

Local regressions:
- `npx tsx src/modules/chat/message-state.test.ts`
- `npx tsx src/modules/connections/interest-chat.test.ts`

Media implementation/evidence remains separately owned; see
`docs/progress/M08-media.md`. This change does not edit media helpers.
