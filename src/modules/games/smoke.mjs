// Local transactional/RLS check. Install @electric-sql/pglite outside the repository,
// then set PGLITE_PACKAGE to its dist/index.js path. Never contacts a remote database.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { relationRules, safePairRelations } from "./relations.ts";
import { acceptGameResponse } from "./client-snapshot.ts";
const { PGlite } = process.env.PGLITE_PACKAGE
  ? await import(pathToFileURL(process.env.PGLITE_PACKAGE).href) : await import("@electric-sql/pglite");
const db = new PGlite();
const root = new URL("../../../", import.meta.url);
const sql = name => readFileSync(new URL(`supabase/migrations/${name}`, root), "utf8");
const a = "00000000-0000-4000-8000-000000000001";
const b = "00000000-0000-4000-8000-000000000002";
const outsider = "00000000-0000-4000-8000-000000000003";
const connection = "00000000-0000-4000-8000-000000000010";
await db.exec(`
create role anon; create role authenticated;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as
$$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated;
create table public.accounts(id uuid primary key,status text default 'active',cohort text default 'fictional',profile_version integer not null default 0);
create table public.recommendations(id uuid primary key);
create table public.credit_reservations(connection_id uuid);
create table public.credit_entries(connection_id uuid);
create table public.blocks(blocker_id uuid,blocked_id uuid);
create table public.trust_restrictions(user_id uuid);
create table public.trust_settings(user_id uuid primary key,notifications_enabled boolean not null default true);
create table public.member_profiles(user_id uuid primary key,city_id text,intention text,bio text);
create table public.feature_states(user_id uuid,feature_id text,state jsonb,primary key(user_id,feature_id));
create table public.outbox(event_key text unique,category text,entity_id uuid);
insert into public.accounts(id) values('${a}'),('${b}'),('${outsider}');
insert into auth.users values('${a}'),('${b}'),('${outsider}');
insert into public.member_profiles values('${a}','pune','long-term','Private-looking prose must never be parsed'),
 ('${b}','pune','long-term','Different prose must not affect choices');
`);
const platform = sql("20261211000000_platform.sql");
await db.exec(platform.slice(0, platform.indexOf("create table public.outbox")));
await db.exec(sql("20261211060000_connections.sql"));
// Proves 070000 creates successfully BEFORE the late helper exists.
await db.exec(sql("20261211070000_games.sql"));
await db.exec(sql("20261211080000_chat.sql"));
const integration = sql("20261211120100_discovery_connections.sql");
const helper = integration.slice(integration.indexOf("create function public.can_access_connection"), integration.indexOf("create function public.internal_reserve"));
await db.exec(helper);
await db.exec(sql("20261211120200_game_access.sql"));
const entryOids = (await db.query(`select 'public.get_game(uuid)'::regprocedure::oid as snapshot,
 'public.game_action(uuid,text,integer,uuid,jsonb)'::regprocedure::oid as action`)).rows[0];
await db.exec("prepare before_upgrade_get(uuid) as select public.get_game($1) as result");
await db.exec(sql("20261211121200_pair_relations.sql"));
const initialClones = (await db.query(`select pg_get_functiondef('public.internal_game_snapshot_v1(uuid)'::regprocedure) as snapshot,
 pg_get_functiondef('public.internal_game_action_v1(uuid,text,integer,uuid,jsonb)'::regprocedure) as action`)).rows[0];
await db.exec(sql("20261211121800_pair_authorization.sql"));
assert.deepEqual((await db.query(`select pg_get_functiondef('public.internal_game_snapshot_v1(uuid)'::regprocedure) as snapshot,
 pg_get_functiondef('public.internal_game_action_v1(uuid,text,integer,uuid,jsonb)'::regprocedure) as action`)).rows[0], initialClones,
 "forward migration must not re-clone/wrap legacy implementations");
assert.deepEqual((await db.query(`select 'public.get_game(uuid)'::regprocedure::oid as snapshot,
 'public.game_action(uuid,text,integer,uuid,jsonb)'::regprocedure::oid as action`)).rows[0], entryOids,
 "public entry point OIDs preserved for already-prepared callers");
await db.exec(`insert into public.connections(id,user_low,user_high,cohort) values('${connection}','${a}','${b}','fictional');
insert into public.connection_members(connection_id,user_id) values('${connection}','${a}'),('${connection}','${b}');`);
let sequence = 20;
const key = () => `00000000-0000-4000-8000-${String(sequence++).padStart(12,"0")}`;
async function actor(user) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
  await db.exec("set role authenticated");
}
async function rpc(fn, args, casts) {
  const placeholders = args.map((_, i) => `$${i + 1}${casts?.[i] ? `::${casts[i]}` : ""}`).join(",");
  const { rows } = await db.query(`select public.${fn}(${placeholders}) as result`, args);
  return rows[0].result;
}
const get = id => rpc("get_game", [id]);
const action = (game, name, payload = {}, requestId = key()) =>
  rpc("game_action", [game.id, name, game.state_version, requestId, JSON.stringify(payload)], ["uuid","text","integer","uuid","jsonb"]);
async function create(mechanic = "mind", deeper = false, publicTopics = false) {
  await actor(a);
  return rpc("create_game", [connection, mechanic, key(), deeper, publicTopics], ["uuid","text","uuid","boolean","boolean"]);
}
async function joined(mechanic = "mind", deeper = false) {
  const invited = await create(mechanic, deeper);
  await actor(b);
  return action(invited, "join", { deeperConsent: deeper });
}
let game = await joined();
const roundId = game.rounds[0].id;
await actor(a);
const answerKey = key();
game = await action(game, "answer", { roundId, choice: 1, prediction: 2 }, answerKey);
assert.equal(game.rounds[0].state, "open");
assert.equal(game.rounds[0].answers.length, 1);
assert.equal(game.state_version, 2, "first submission must not alter public version");
await action(game, "answer", { roundId, choice: 1, prediction: 2 }, answerKey);
await actor(b);
const before = await get(game.id);
assert.equal(before.rounds[0].answers.length, 0, "partner answer excluded from snapshot");
assert.equal((await db.query("select * from public.game_answers where round_id=$1", [roundId])).rows.length, 0, "direct RLS hides partner");
game = await action(before, "answer", { roundId, choice: 2 });
assert.equal(game.rounds[0].state, "revealed");
assert.equal(game.rounds[0].answers.length, 2);
assert.match(game.rounds[0].branch_prompt, /each arrangement/);
assert.match(game.rounds[1].branch_prompt, /both preferences/);
assert.equal((await db.query("select * from public.game_answers where round_id=$1", [roundId])).rows.length, 2);
await assert.rejects(() => action(before, "advance"), /STALE_STATE/);
game = await action(game, "reflect", { kind: "why", body: "A fictional reason." });
const continuationKey = key();
game = await action(game, "advance", {}, continuationKey);
assert.equal(game.current_round, 1);
game = await action(game, "advance", {}, continuationKey);
assert.equal(game.current_round, 1);
await actor(a);
game = await action(await get(game.id), "advance");
assert.equal(game.current_round, 2);
game = await action(game, "answer", { roundId: game.rounds[1].id, choice: 0 });
await actor(b);
game = await action(await get(game.id), "skip", { roundId: game.rounds[1].id });
assert.equal(game.rounds[1].state, "skipped");
assert.equal(game.rounds[1].answers.length, 0, "skipped partner choice stays hidden");
game = await action(game, "advance");
await actor(a);
game = await action(await get(game.id), "advance");
assert.equal(game.current_round, 3);
game = await action(game, "pause");
await actor(b);
await assert.rejects(() => action(game, "answer", { roundId: game.rounds[2].id, choice: 0 }), /STALE_STATE/);
await actor(a);
game = await action(game, "resume");
game = await action(game, "skip", { roundId: game.rounds[2].id });
game = await action(game, "advance");
await actor(b);
game = await action(await get(game.id), "advance");
assert.equal(game.stage, "completed");
await actor(outsider);
await assert.rejects(() => get(game.id), /NOT_FOUND/);
assert.equal((await db.query("select * from public.game_answers")).rows.length, 0);
await actor(a);
await assert.rejects(() => create("life"), /STALE_STATE/);
await assert.rejects(() => create("life", null), /STALE_STATE/);
let life = await create("life", true);
assert.deepEqual(life.rounds, [], "no deeper scenes before independent mutual consent");
await actor(b);
assert.equal((await db.query("select * from public.game_rounds where session_id=$1", [life.id])).rows.length, 0, "REST cannot bypass deeper opt-in");
await assert.rejects(() => action(life, "join"), /STALE_STATE/);
life = await action(life, "join", { deeperConsent: true });
assert.equal(life.stage, "active");
let adventure = await joined("adventure");
adventure = await action(adventure, "answer", { roundId: adventure.rounds[0].id, choice: 0 });
await actor(a);
adventure = await action(await get(adventure.id), "answer", { roundId: adventure.rounds[0].id, choice: 0 });
adventure = await action(adventure, "arrange", { body: "A slow afternoon by the water." });
await assert.rejects(() => action(adventure, "agree"), /STALE_STATE/);
await actor(b);
adventure = await action(await get(adventure.id), "agree");
assert.equal(adventure.rounds[0].arrangement_accepted, true);
for (const mechanic of ["story", "perspectives", "new"]) {
  let scene = await joined(mechanic);
  assert.equal(scene.rounds.length, 3);
  scene = await action(scene, "answer", { roundId: scene.rounds[0].id, choice: 0 });
  await actor(a);
  scene = await action(await get(scene.id), "answer", { roundId: scene.rounds[0].id, choice: 1 });
  if (mechanic === "perspectives") {
    scene = await action(scene, "perspective", { choice: 2 });
    assert.match(scene.rounds[0].reflections[0].body, /another perspective/);
  } else {
    scene = await action(scene, "reflect", { kind: mechanic === "story" ? "why" : "recommendation", body: mechanic === "story" ? "A fictional memory about a cup." : "Try sketching a spoon for five minutes." });
    assert.equal(scene.rounds[0].reflections.length, 1);
  }
  scene = await action(scene, "close");
  assert.equal(scene.stage, "closed");
}
const declined = await create("mind");
await actor(b);
assert.equal((await action(declined, "decline")).stage, "declined");
await db.exec("reset role");
assert.equal((await db.query("select count(*)::int as n from public.outbox where event_key=$1", [`game-reveal:${roundId}`])).rows[0].n, 1);
await db.exec(`insert into public.blocks values('${a}','${b}')`);
await actor(a);
await assert.rejects(() => get(game.id), /NOT_FOUND/);
assert.equal((await db.query("select * from public.game_answers")).rows.length, 0, "block revokes REST reads");
await assert.rejects(() => db.query("insert into public.game_answers(round_id,user_id,choice) values($1,$2,0)", [roundId, a]), /permission denied/);
await db.exec("reset role");
await db.exec("delete from public.blocks");
await db.exec(`insert into public.trust_restrictions values('${a}')`);
await actor(a);
await assert.rejects(() => get(game.id), /NOT_FOUND/);
await db.exec("reset role");
await db.exec("delete from public.trust_restrictions");
await db.exec("delete from public.rate_limits");
// Compare actual bundles against identical game history, not just adapter output.
async function previewBundle(publicTopics, partnerTopics = publicTopics) {
  await db.exec("begin");
  try {
    let candidate = await create("mind", false, publicTopics);
    await actor(b);
    candidate = await action(candidate, "join", { publicTopicsConsent: partnerTopics });
    return candidate.rounds.map(r => r.snapshot);
  } finally { await db.exec("rollback"); }
}
const genericBefore = await previewBundle(false);
const publicBefore = await previewBundle(true);
await db.exec("reset role");
await db.exec(`update public.member_profiles set bio='mountains, beach, family, all ignored';
 insert into public.feature_states values('${a}','world.belief.self_declared_belief','{"value":"hidden-before","visibility":"shareable","confirmed":true,"source":"confirmed","conflict":false}'),
 ('${b}','world.belief.self_declared_belief','{"value":"hidden-before","visibility":"shareable","confirmed":true,"source":"confirmed","conflict":false}');`);
assert.deepEqual(await previewBundle(false), genericBefore);
assert.deepEqual(await previewBundle(true), publicBefore, "private values and bios cannot alter actual scene snapshots");
await db.exec("reset role");
await db.exec(`update public.member_profiles set city_id='mumbai',intention='exploring' where user_id='${b}'`);
assert.deepEqual(await previewBundle(false), genericBefore, "without mutual permission even public fields cannot affect scenes");
await db.exec("reset role");
await db.exec(`update public.member_profiles set city_id='pune',intention='long-term' where user_id='${b}'`);
// Exact JSON persisted by inference: confirmed/corrected categorical value with
// explicit shareable visibility. No evidence or acceptablePartner projection.
const shared = value => ({ value, source: "confirmed", confirmed: true, conflict: false, visibility: "shareable", context: {} });
async function position(user, feature, state) {
  await db.exec("reset role");
  await db.query(`insert into public.feature_states values($1,$2,$3::jsonb)
   on conflict(user_id,feature_id) do update set state=excluded.state`, [user,feature,JSON.stringify(state)]);
  await db.query("update public.accounts set profile_version=profile_version+1 where id=$1", [user]);
}
const interest = "life.leisure.interest_set", planning = "life.routine.planning_style", time = "practical.time.meeting_availability";
await position(a, interest, shared("Arts and making"));
await position(b, interest, shared("Books and ideas"));
// Permission matrix: creator-only and invitee-only opt-in both use generic fallback.
for (const [creatorAllows, partnerAllows] of [[true,false],[false,true],[true,true]]) {
  let personalized = await create("mind", false, creatorAllows);
  await actor(b);
  personalized = await action(personalized, "join", { publicTopicsConsent: partnerAllows });
  assert.equal(personalized.personalization_source, creatorAllows && partnerAllows ? "mutually_shared_positions" : "generic_pair_seed");
  if (creatorAllows && partnerAllows) {
    assert.equal(personalized.rounds[0].snapshot.id, "mind-surprise");
    await assert.rejects(() => rpc("internal_game_public_topics", [personalized.id]), /permission denied/);
    await assert.rejects(() => rpc("internal_game_pair_relations", [personalized.id]), /permission denied/);
    await assert.rejects(() => db.query("select * from public.game_relation_authorizations"), /permission denied/);
    await db.exec("reset role");
    const topics = await rpc("internal_game_public_topics", [personalized.id]);
    assert.deepEqual(topics, ["creative_exchange"]);
    await db.exec(`update public.member_profiles set bio='beach mountain secret relocation anything';
      update public.feature_states set state='{"value":"secret-changed"}' where feature_id like 'world.%';`);
    assert.deepEqual(await rpc("internal_game_public_topics", [personalized.id]), topics, "bios/private feature values cannot change public topics");
    await db.exec(`update public.member_profiles set city_id='mumbai',intention='exploring' where user_id='${b}'`);
    assert.deepEqual(await rpc("internal_game_public_topics", [personalized.id]), topics, "public city/intention no longer influences selection");
  }
  await actor(a);
  await action(await get(personalized.id), "close");
}
// Real bundle invariance and live revocation, not just adapter projections.
await db.exec("reset role");
await db.exec("delete from public.rate_limits");
const shareableBefore = await previewBundle(true);
assert.deepEqual(await previewBundle(true, false), await previewBundle(false));
assert.deepEqual(await previewBundle(false, true), await previewBundle(false));
await position(a, interest, { ...shared("Arts and making"), importance: 1, flexibility: 0,
  acceptablePartner: { type: "set", values: ["private"] }, context: { note: "private motivation" }, evidenceIds: ["secret"] });
await position(b, "life.habits.smoking_preference", shared("I smoke regularly"));
assert.deepEqual(await previewBundle(true), shareableBefore, "private attributes and restricted positions cannot change actual snapshots");
assert.deepEqual(await previewBundle(true, false), await previewBundle(false), "one-sided game consent remains invariant under private mutations");
// One private position, inferred position, conflict, suppression, unknown typed value:
// all must fall back independently of the private value.
for (const patch of [{ visibility: "private" }, { confirmed: false }, { source: "inferred" },
  { conflict: true }, { context: { suppressed: true } }, { value: { type: "set", values: ["Books and ideas"] } }]) {
  await position(b, interest, { ...shared("Books and ideas"), ...patch });
  assert.deepEqual(await previewBundle(true), await previewBundle(false));
}
await position(b, interest, shared("Books and ideas"));
let revoked = await create("mind", false, true);
await actor(b);
revoked = await action(revoked, "join", { publicTopicsConsent: true });
await actor(a);
revoked = await action(revoked, "answer", { roundId: revoked.rounds[0].id, choice: 1 });
await position(b, interest, { ...shared("Books and ideas"), visibility: "private" });
await actor(a);
const sanitized = await get(revoked.id);
assert.deepEqual(sanitized.rounds, [], "withdrawal suppresses even a partially answered snapshot");
assert.equal(sanitized.state_version, revoked.state_version, "assessment withdrawal need not change gameplay revision");
assert.ok(sanitized.authorization_revision.profile_high > revoked.authorization_revision.profile_high, "withdrawal advances independent authorization vector");
assert.equal(sanitized.authorization_revision.profile_low, revoked.authorization_revision.profile_low);
assert.deepEqual((await rpc("list_games", [connection])).find(g => g.id === revoked.id).authorization_revision, sanitized.authorization_revision);
assert.equal(acceptGameResponse(revoked, sanitized, 1, 2), true, "real SQL revocation supersedes issuance order");
assert.equal(acceptGameResponse(sanitized, revoked, 2, 2), false, "real prerevocation SQL response cannot restore clues with equal gameplay version");
assert.deepEqual((await db.query(`execute before_upgrade_get('${revoked.id}')`)).rows[0].result.rounds, [], "prepared pre-upgrade caller cannot bypass revocation");
assert.equal((await get(revoked.id)).stage, "closed");
assert.equal((await rpc("list_games", [connection])).find(g => g.id === revoked.id).personalization_source, "generic_pair_seed");
assert.equal((await db.query("select * from public.game_sessions where id=$1", [revoked.id])).rows.length, 0, "REST session source also suppressed");
assert.equal((await db.query("select * from public.game_rounds where session_id=$1", [revoked.id])).rows.length, 0, "REST hides snapshot topic clues");
assert.equal((await db.query("select * from public.game_answers where round_id=$1", [revoked.rounds[0].id])).rows.length, 0);
assert.equal((await action(revoked, "answer", { roundId: revoked.rounds[0].id, choice: 1 })).stage, "closed", "unsafe stale action cannot reveal");
await position(b, interest, shared("Books and ideas"));
let withdrawn = await create("mind", false, true);
await actor(b);
withdrawn = await action(withdrawn, "join", { publicTopicsConsent: true });
const withdrawalKey = key();
const withdrew = await action(withdrawn, "withdraw_personalization", {}, withdrawalKey);
assert.equal(withdrew.stage, "closed");
assert.ok(withdrew.authorization_revision.permission > withdrawn.authorization_revision.permission, "per-game withdrawal advances permission revision");
assert.deepEqual(withdrew.rounds, []);
assert.deepEqual((await action(withdrawn, "withdraw_personalization", {}, withdrawalKey)).rounds, []);
await actor(a);
assert.deepEqual((await get(withdrawn.id)).rounds, [], "per-game opt-out suppresses clues for partner too");
// Withdrawal also suppresses previously revealed choices and shared reflections:
// preserving their old scene would leak the now-unshared selecting topic.
let revealedWithdrawal = await create("story", false, true);
await actor(b);
revealedWithdrawal = await action(revealedWithdrawal, "join", { publicTopicsConsent: true });
revealedWithdrawal = await action(revealedWithdrawal, "answer", { roundId: revealedWithdrawal.rounds[0].id, choice: 0 });
await actor(a);
revealedWithdrawal = await action(await get(revealedWithdrawal.id), "answer", { roundId: revealedWithdrawal.rounds[0].id, choice: 1 });
revealedWithdrawal = await action(revealedWithdrawal, "reflect", { kind: "why", body: "A deliberately shared fictional explanation." });
assert.equal(revealedWithdrawal.rounds[0].state, "revealed");
await position(b, interest, { ...shared("Books and ideas"), visibility: "private" });
await actor(a);
assert.deepEqual((await get(revealedWithdrawal.id)).rounds, []);
for (const table of ["game_answers", "game_reflections", "game_continuations"]) {
  assert.equal((await db.query(`select * from public.${table} where round_id=$1`, [revealedWithdrawal.rounds[0].id])).rows.length, 0, `REST revokes ${table}`);
}
await position(b, interest, shared("Books and ideas"));
// Check every relation kind against SQL, with only mutually shared position inputs.
await db.exec("reset role");
const graph = id => rpc("internal_game_pair_relations", [id]);
// Use the still-consented revoked game: a position withdrawal closed it but must
// never mutate either person's private assessment or per-game permission.
await position(a, planning, shared("Plan in advance"));
await position(b, planning, shared("Have one anchor and leave room"));
await position(a, time, shared("Weekends"));
await position(b, time, shared("Weekends"));
assert.deepEqual((await graph(revoked.id)).map(e => e.kind), ["complementary_interests","manageable_difference","practical"]);
await position(b, interest, shared("Arts and making"));
assert.equal((await graph(revoked.id))[0].kind, "common_ground");
await position(b, planning, shared("Keep it largely unplanned"));
assert.equal((await graph(revoked.id)).some(e => e.kind === "manageable_difference"), false, "no invented tolerance for arbitrary differences");
// Typed positions use exactly the reviewed labels, not arbitrary array text.
await db.exec("delete from public.feature_states");
await position(a, interest, shared(["Arts and making", "Books and ideas"]));
await position(b, interest, shared(["Books and ideas", "Sports and movement"]));
assert.deepEqual(await previewBundle(true, false), await previewBundle(false));
assert.equal((await previewBundle(true))[0].id, "mind-surprise");
const typedBefore = await previewBundle(true);
for (const patch of [{ visibility: "private" }, { source: "inferred" }, { confirmed: false }, { conflict: true }, { context: { suppressed: true } }]) {
  await position(b, interest, { ...shared(["Books and ideas", "Sports and movement"]), ...patch });
  assert.deepEqual(await previewBundle(true), await previewBundle(false), "typed positions require unchanged explicit sharing/confirmation barriers");
}
await position(b, interest, { ...shared(["Sports and movement", "Books and ideas"]), source: "corrected", context: { note: "never select from this" }, acceptablePartner: { type: "any" } });
assert.deepEqual(await previewBundle(true), typedBefore, "set order/private changes cannot affect actual scenes");
let typedRevoked = await create("mind", false, true);
await actor(b);
typedRevoked = await action(typedRevoked, "join", { publicTopicsConsent: true });
await actor(a);
typedRevoked = await action(typedRevoked, "answer", { roundId: typedRevoked.rounds[0].id, choice: 0 });
await position(b, interest, shared(["Sports and movement"]));
await actor(a);
assert.deepEqual((await get(typedRevoked.id)).rounds, [], "losing last shared set member suppresses old common-ground snapshots");
assert.equal((await db.query("select * from public.game_rounds where session_id=$1", [typedRevoked.id])).rows.length, 0);
await action(typedRevoked, "close");
await db.exec("reset role");
await db.exec("delete from public.feature_states");
await position(a, time, shared(["Weekday evenings", "Weekends"]));
await position(b, time, shared(["Weekends"]));
let typedTime = await create("mind", false, true);
await actor(b);
typedTime = await action(typedTime, "join", { publicTopicsConsent: true });
assert.equal(typedTime.personalization_source, "mutually_shared_positions");
await position(b, time, { ...shared(["Weekends"]), visibility: "private" });
await actor(a);
assert.deepEqual((await get(typedTime.id)).rounds, []);
assert.equal((await db.query("select * from public.game_rounds where session_id=$1", [typedTime.id])).rows.length, 0);
// Owned graph metadata follows the session FK cascade; no custom privacy export.
await db.exec("reset role");
assert.equal((await db.query("select count(*)::int n from public.game_relation_authorizations where session_id=$1", [typedTime.id])).rows[0].n, 1);
const provenance = (await db.query("select relations from public.game_relation_authorizations where session_id=$1", [typedTime.id])).rows[0].relations;
for (const edge of provenance) assert.deepEqual(Object.keys(edge).sort(), ["kind", "ruleId", "topicId"], "provenance has no selected array members or private state");
await db.query("delete from public.game_sessions where id=$1", [typedTime.id]);
assert.equal((await db.query("select count(*)::int n from public.game_relation_authorizations where session_id=$1", [typedTime.id])).rows[0].n, 0);
// Exhaustive scalar/typed-set matrix agrees with the public pure interface.
await db.exec("delete from public.feature_states");
let parityCases = 0;
for (const rule of relationRules) {
  const values = [...rule.values];
  if (rule.allowSet) for (let mask = 1; mask < 2 ** rule.values.length; mask++) {
    values.push(rule.values.filter((_, index) => mask & 2 ** index));
  }
  values.push([], [rule.values[0], rule.values[0]], [rule.values[0], "unreviewed"], [rule.values[0], null],
    [rule.values[0], 1], [[rule.values[0]]], { type: "set", values: [rule.values[0]] });
  for (const av of values) for (const bv of values) {
    await position(a, rule.featureId, shared(av));
    await position(b, rule.featureId, shared(bv));
    assert.deepEqual(await graph(revoked.id),
      safePairRelations({ [rule.featureId]: shared(av) }, { [rule.featureId]: shared(bv) }, true, true));
    parityCases++;
  }
  await db.exec("delete from public.feature_states");
}
console.log(`PASS: ${parityCases} SQL/pure scalar/set/malformed pair comparisons; typed snapshot invariance/revocation; session graph cascade.`);
// Notifications are generic connection pointers and must obey per-recipient preferences.
await db.exec("reset role");
await db.exec(`insert into public.trust_settings values('${b}',false)`);
const countNotifications = async user => (await db.query("select count(*)::int as n from public.notifications where user_id=$1", [user])).rows[0].n;
const priorCount = await countNotifications(b);
let muted = await create("new");
await db.exec("reset role");
assert.equal(await countNotifications(b), priorCount);
await actor(b);
muted = await action(muted, "join");
await actor(a);
muted = await action(await get(muted.id), "answer", { roundId: muted.rounds[0].id, choice: 0 });
await db.exec("reset role");
assert.equal(await countNotifications(b), priorCount, "first private submission emits no notification");
await actor(b);
muted = await action(await get(muted.id), "answer", { roundId: muted.rounds[0].id, choice: 0 });
await db.exec("reset role");
assert.equal(await countNotifications(b), priorCount, "muted recipient receives no reveal notification");
assert.equal((await db.query("select count(*)::int as n from public.notifications where entity_id<>$1 or category<>'game'", [connection])).rows[0].n, 0);
assert.equal((await db.query("select count(*)::int as n from public.notifications where event_key like $1", [`game:${muted.id}:revealed:%`])).rows[0].n, 1);
const createReplay = key();
await actor(a);
const replayed = await rpc("create_game", [connection, "mind", createReplay, false, false], ["uuid","text","uuid","boolean","boolean"]);
await db.exec("reset role");
await db.query("update public.rate_limits set count=12,window_start=date_trunc('minute',now()) where user_id=$1 and scope='games:create'", [a]);
await actor(a);
await assert.rejects(() => rpc("create_game", [connection, "mind", createReplay, false, false], ["uuid","text","uuid","boolean","boolean"]), /RATE_LIMITED/);
await db.exec("reset role");
await db.query("update public.rate_limits set count=60,window_start=date_trunc('minute',now()) where user_id=$1 and scope='games:mutate'", [a]);
await actor(a);
await assert.rejects(() => action(replayed, "close"), /RATE_LIMITED/);
await db.close();
console.log("PASS: additive migration order; six mechanics/24 scenes/three rounds; bilateral shareable-position permissions; exhaustive SQL/pure rule parity; private/bio invariance; live feature/per-game revocation across RPC and REST, including revealed history; hidden answers; atomic reveal/outbox; branches; stale/idempotent transitions; skip; mutual advance; pause; completion; arrangement consent; outsider/block/restriction denial; opaque notifications; fixed direct-RPC rate limits.");
