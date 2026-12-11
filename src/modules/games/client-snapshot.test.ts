import assert from "node:assert/strict";
import { acceptGameResponse, reconcileGameResponses, rememberGameResponses } from "./client-snapshot";

const original = { id: "game", state_version: 2,
  authorization_revision: { profile_low: 3, profile_high: 4, permission: 2 }, rounds: ["personalized"] };
const revoked = { ...original, authorization_revision: { ...original.authorization_revision, profile_high: 5 }, rounds: [] };
assert.equal(acceptGameResponse(original, revoked, 2, 2), true);
assert.equal(acceptGameResponse(revoked, original, 3, 3), false, "same gameplay version cannot undo a newer authorization projection");
for (const axis of ["profile_low", "profile_high", "permission"] as const) {
  const older = { ...revoked, state_version: 99, authorization_revision: { ...revoked.authorization_revision, [axis]: revoked.authorization_revision[axis] - 1 } };
  assert.equal(acceptGameResponse(revoked, older, 4, 4), false, `newer gameplay version cannot override older ${axis}`);
}
assert.equal(acceptGameResponse(original, original, 1, 2), false, "equal authorization versions still require the latest request generation");
assert.equal(acceptGameResponse(revoked, { ...revoked, authorization_revision: undefined! }, 3, 3), false);
assert.deepEqual(reconcileGameResponses([revoked], [original], 4, 4), [revoked], "summary/history reconciliation retains sanitized projection");
assert.deepEqual(reconcileGameResponses([revoked], [original], 1, 2), [revoked]);
assert.equal(acceptGameResponse(original, revoked, 1, 2), true, "new authorization knowledge wins even from an older-issued request");
assert.deepEqual(reconcileGameResponses([original], [revoked], 1, 2), [revoked]);
assert.deepEqual(reconcileGameResponses([], [revoked], 1, 2), [revoked], "initial superseded authorization knowledge is retained too");
const known = new Map<string, typeof original>();
rememberGameResponses(known, [revoked], 1, 2);
assert.deepEqual(rememberGameResponses(known, [original], 2, 2), [revoked], "initial late authorized response cannot forget a superseded sanitized read");
assert.deepEqual(reconcileGameResponses([revoked], [], 3, 3), []);
assert.deepEqual(reconcileGameResponses([], rememberGameResponses(known, [original], 4, 4), 4, 4), [revoked],
  "removing/reloading a list entry cannot erase its authorization high-water mark");

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}
async function delayedOrdering() {
  let generation = 0, current = original;
  const oldPoll = deferred<typeof original>(), sanitizedManual = deferred<typeof original>();
  async function request(promise: Promise<typeof original>) {
    const issued = ++generation;
    const result = await promise;
    if (acceptGameResponse(current, result, issued, generation)) current = result;
  }
  const first = request(oldPoll.promise), second = request(sanitizedManual.promise);
  sanitizedManual.resolve(revoked);
  await second;
  oldPoll.resolve(original);
  await first;
  assert.deepEqual(current.rounds, [], "delayed prerevocation poll cannot restore personalized rounds after manual refresh");
  // Even a later-issued response from an older server snapshot cannot regress auth.
  await request(Promise.resolve(original));
  assert.deepEqual(current.rounds, []);
  const withdrawal = { ...revoked, state_version: 3, authorization_revision: { ...revoked.authorization_revision, permission: 3 } };
  await request(Promise.resolve(withdrawal));
  assert.equal(current.authorization_revision.permission, 3);
  // Issuance order and database snapshot order can differ. The older-issued
  // request may be the one that observes withdrawal, and must still fence it.
  current = original;
  const olderIssued = deferred<typeof original>(), newerIssued = deferred<typeof original>();
  const third = request(olderIssued.promise), fourth = request(newerIssued.promise);
  olderIssued.resolve(revoked);
  await third;
  newerIssued.resolve(original);
  await fourth;
  assert.deepEqual(current.rounds, [], "superseded request's newer authorization observation cannot be forgotten");
}
void delayedOrdering().then(() => console.log("PASS: delayed poll/manual ordering; independent authorization vector axes; equal-version revocation; summary/history response gates."));
