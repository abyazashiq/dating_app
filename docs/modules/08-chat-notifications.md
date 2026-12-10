# M08 — Chat and notifications
Authority master §13. Own chat module, chat component, messages APIs,
notifications routes/APIs, media helpers, migration 0800 range.
Persist text <=2000 chars, participant/send-state/block guards, sender/client UUID
dedup, stable cursor pagination, optimistic retry, visible-page 5–10s polling with
backoff if realtime unavailable. No presence or HTML. Notifications owner-only,
generic opaque IDs, explicit read operation. No raw answer notification payload.
Profile storage private, bounded raster images and EXIF-stripping reencode if upload
implemented; fictional avatar works without photo. No private caching.
Dependencies M01/M06/M07. Checklist H01,H02. Handoff docs/progress/M08.md.
