# Membership
Checkout presentation now uses “Checkout” / “Activate membership” and a compact
no-charge note, not repeated bold demo banners. A saved activation is not described
as a real charge or a guarantee that an old membership remains active. Existing
SQL/provider/demo-only semantics and no-card/UPI-input boundary are unchanged.
Presentation evidence: `docs/AUTH_UX_IMPROVEMENTS.md`.

Versioned plans and simulated checkout; Postgres owns entitlements and append-only
credit lots. Public server interface `membership` exposes listPlans/getOrder/
getBalance/createOrder/completeOrder/cancelOrder. DemoPaymentProvider is the only
adapter. All transitions are authenticated RPC, with locked account/order and
idempotent business keys. No local success redirect grants membership.

Schema: migration 050000; cross-module RPCs integrated in 120000 after matching and
connections. Prices integer paise. Existing conversations never require repurchase.
No money collected. Remote concurrency and supply gates require authorized DB smoke.
