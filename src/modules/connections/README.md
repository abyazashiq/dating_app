# Connections
Server interface: requireParticipant(id, active=true), listConnections,
getConnection, expressInterest(recommendationId, action), qualifyConnection,
closeConnection, setDiscovery, recordOutcome, reconcileCredits.

Canonical UUID pair and two sorted account locks prevent duplicate pair/capacity/
credit races. Qualification is independent and private; only both confirmations
consume reservations. Decline has no pressure or chat gate. Close and block deny
sends immediately and release unconsumed credits. Expiry reconciliation is explicit
POST, not a side effect of GET. Credit state lives in membership lots, not UI.
