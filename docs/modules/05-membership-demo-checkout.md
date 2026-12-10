# M05 — Membership and demo payment
Authority master §10. Own membership module/pages/checkout APIs, migration 0500.
Persist versioned ₹599/5 plan, pending order, owner-only demo pay/cancel/receipt,
server pricing, availability recheck, exactly-once transactional grant. Demo only.
Append-only ledger grant/reserve/release/consume/restore/expire, business event
uniqueness, sorted account locks, nonnegative balances, membership lot provenance.
Expose credit and entitlement public service functions; connections call SQL
reservation primitives. No direct client ledger/order writes, no payment SDK.
UI clear no-money label, insufficient supply, stale order, repeat-success states.
Dependencies M01/M04 contracts. Checklist B01–B05. Handoff docs/progress/M05.md.
