# Chat and notifications
Plain text persisted messages; no HTML, presence, external tracking or E2E encryption
claim. API uses authenticated participant RPCs with immediate block/state rechecks.
Client UUID deduplicates retry. Stable descending (created_at,id) cursor, 50 messages.
Visible-page polling starts at 7 seconds and backs off to 60 seconds on failure;
manual refresh works without realtime. No private browser caches/offline queue.
Notifications contain generic category and opaque connection ID only.

Profile uploads are not yet implemented: original fictional avatars require no
photo. Private media table is deny-by-default, not an asserted working upload flow.
