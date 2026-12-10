// Local transactional/RLS check. Install @electric-sql/pglite outside the repository,
// then set PGLITE_PACKAGE to its dist/index.js path. Never contacts a remote database.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const { PGlite } = await import(pathToFileURL(process.env.PGLITE_PACKAGE).href);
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
create function auth.uid() returns uuid language sql stable as
$$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated;
create table public.accounts(id uuid primary key,status text default 'active',cohort text default 'fictional');
create table public.recommendations(id uuid primary key);
create table public.credit_reservations(connection_id uuid);
create table public.credit_entries(connection_id uuid);
create table public.blocks(user_id uuid,target_id uuid);
create table public.outbox(event_key text unique,category text,entity_id uuid);
insert into public.accounts(id) values('${a}'),('${b}'),('${outsider}');
`);
await db.exec(sql("20261211060000_connections.sql"));
// Proves 070000 creates successfully BEFORE the late helper exists.
await db.exec(sql("20261211070000_games.sql"));
const integration = sql("20261211120100_discovery_connections.sql");
const helper = integration.slice(integration.indexOf("create function public.can_access_connection"), integration.indexOf("create function public.internal_reserve"));
await db.exec(helper);
await db.exec(sql("20261211120200_game_access.sql"));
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
async function create(mechanic = "mind", deeper = false) {
  await actor(a);
  return rpc("create_game", [connection, mechanic, key(), deeper], ["uuid","text","uuid","boolean"]);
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
await db.close();
console.log("PASS: migration order; six mechanics; invitation/deeper consent; independent hidden answers; REST RLS; atomic reveal/outbox; branches; stale/idempotent transitions; skip; mutual advance; pause; completion; arrangement consent; decline/close; outsider and block denial.");
