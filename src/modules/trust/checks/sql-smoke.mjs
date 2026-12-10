// Local ephemeral PostgreSQL smoke test. Requires PGLITE_MODULE pointing to an
// externally installed @electric-sql/pglite dist/index.js; no project dependency.
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const { PGlite } = await import(pathToFileURL(process.env.PGLITE_MODULE).href);
const db = new PGlite();
const member = "00000000-0000-4000-8000-000000000001";
const target = "00000000-0000-4000-8000-000000000002";
const moderator = "00000000-0000-4000-8000-000000000003";
const outsider = "00000000-0000-4000-8000-000000000004";
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks++; };
const scalar = async (sql, params = []) => (await db.query(sql, params)).rows[0]?.value;
async function actor(id, role = "authenticated") {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id ?? ""]);
  await db.exec(`set role ${role}`);
}
async function denied(sql, params = []) {
  await assert.rejects(() => db.query(sql, params)); checks++;
}
try {
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to anon,authenticated,service_role;
    grant execute on function auth.uid() to anon,authenticated,service_role;
    create table auth.users(id uuid primary key);
    create table public.accounts(
      id uuid primary key references auth.users(id) on delete cascade,
      role text not null default 'member',mode text not null default 'evaluation',
      cohort text not null default 'evaluation',status text not null default 'active',
      discovery_state text not null default 'active', last_active timestamptz
    );
  `);
  for (const id of [member, target, moderator, outsider]) {
    await db.query("insert into auth.users(id) values($1)", [id]);
    await db.query("insert into public.accounts(id,role,cohort) values($1,$2,$3)", [id, id === moderator ? "moderator" : "member", id === outsider ? "other-cohort" : "evaluation"]);
  }
  for (const file of [
    "supabase/migrations/20261211000000_platform.sql",
    "supabase/migrations/20261211090000_trust.sql",
    "supabase/migrations/20261211100000_research.sql",
  ]) await db.exec(await readFile(file, "utf8"));
  check(true, "All three migrations execute in dependency order against minimal identity fixture");
  await actor(null, "anon");
  await denied("select * from public.reports");
  await denied("select public.trust_block($1)", [target]);
  await actor(member);
  check(await scalar("select public.trust_pair_allowed($1,$2) value", [member, target]), "Pair initially allowed");
  check(!await scalar("select public.trust_pair_allowed($1,$2) value", [target, moderator]), "Cannot probe others' pair");
  await denied("select public.trust_block($1)", [outsider]);
  const block = await scalar("select public.trust_block($1) value", [target]);
  check(block === await scalar("select public.trust_block($1) value", [target]), "Block retry is idempotent");
  check(!await scalar("select public.trust_pair_allowed($1,$2) value", [member, target]), "Block prevents forward access");
  await actor(target);
  check(!await scalar("select public.trust_pair_allowed($1,$2) value", [target, member]), "Block prevents reverse access");
  check((await db.query("select * from public.blocks")).rows.length === 0, "Target cannot read blocker private list");
  await actor(member);
  await scalar("select public.trust_unblock($1) value", [target]);
  const report = await scalar("select public.trust_report($1,'harassment','Minimal report','Selected evidence') value", [target]);
  await denied("select public.trust_report_queue()");
  await denied("select public.trust_moderate($1,'suspend','A sufficient reason',1)", [report]);
  await denied("select public.trust_begin_deletion($1)", [member]);
  await actor(target);
  check((await db.query("select * from public.reports")).rows.length === 0, "Report history private to reporter");
  await actor(moderator);
  check((await db.query("select * from public.trust_report_queue()")).rows.length === 1, "Moderator queue scoped");
  await scalar("select public.trust_moderate($1,'restrict','Reviewed scoped evidence',1) value", [report]);
  await denied("select public.trust_moderate($1,'suspend','A sufficient reason',1)", [report]);
  await actor(member);
  check(!await scalar("select public.trust_pair_allowed($1,$2) value", [member, target]), "Restriction enforces pair gate");
  await actor(moderator);
  await scalar("select public.trust_moderate($1,'suspend','Reviewed scoped evidence',2) value", [report]);
  await actor(target);
  await denied("select public.trust_block($1)", [member]);
  await actor(moderator);
  await scalar("select public.trust_moderate($1,'restore','Restoration after review',3) value", [report]);
  await db.exec("reset role");
  check(await scalar("select discovery_state value from public.accounts where id=$1", [target]) === "paused", "Restore does not automatically activate dating");
  check(Number(await scalar("select count(*) value from public.moderation_actions")) === 3, "Actions retained with audit reasons");
  await actor(member);
  check((await db.query("select * from public.research_consent")).rows.length === 0, "Research opt-in absent by default");
  await scalar("select public.research_set_consent(true,'2026-12-11') value");
  await scalar("select public.research_set_consent(false,'2026-12-11') value");
  check(await scalar("select active value from public.research_consent") === false, "Withdrawal persists");
  check((await db.query("select * from public.research_consent_history")).rows.length === 2, "Consent history persists");
  await denied("select public.research_dashboard()");
  await denied("select * from research.synthetic_cohort");
  await actor(moderator);
  check((await scalar("select public.research_dashboard() value")).cells.length === 0, "GET does not generate a release");
  const release = await scalar("select public.research_release() value");
  check(release.cells.every(c => !c.suppressed) && release.cells.reduce((n, c) => n + c.count, 0) === 120, "Fixture counts computed as 80/40 with group and complement >=30");
  const firstTime = release.releasedAt;
  check((await scalar("select public.research_release() value")).releasedAt === firstTime, "Bounded release frequency");
  await db.exec("reset role");
  await db.exec("update research.synthetic_cohort set consent_active=(fixture_id<=29 or fixture_id>80)");
  await db.exec("update public.aggregate_releases set released_at=now()-interval '25 hours'");
  await actor(moderator);
  const suppressed = await scalar("select public.research_release() value");
  check(suppressed.cells.every(c => c.suppressed && c.count === null), "29/40 suppresses BOTH cells (complement rule)");
  await db.exec("reset role");
  await db.exec("update research.synthetic_cohort set consent_active=(fixture_id<=30 or fixture_id>90)");
  await db.exec("update public.aggregate_releases set released_at=now()-interval '25 hours'");
  await actor(moderator);
  check((await scalar("select public.research_release() value")).cells.every(c => !c.suppressed && c.count === 30), "30/30 boundary released");
  await actor(null, "service_role");
  const request = await scalar("select public.trust_begin_deletion($1) value", [member]);
  check(await scalar("select public.trust_claim_deletion($1) value", [request]) === null, "Missing cleanup receipts block Auth deletion");
  await actor(target);
  check(!await scalar("select public.trust_pair_allowed($1,$2) value", [target, member]), "Deletion immediately denies pair gate");
  await db.exec("reset role");
  check(await scalar("select status value from public.accounts where id=$1", [member]) === "deleted", "Deletion hides account");
  const scopes = ["identity", "assessment", "inference", "matching", "membership", "connections", "games", "chat", "storage", "research", "sessions"];
  for (const scope of scopes) await db.query("insert into public.privacy_cleanup_receipts(request_id,scope) values($1,$2)", [request, scope]);
  await db.query("update public.privacy_requests set next_attempt_at=now() where id=$1", [request]);
  await actor(null, "service_role");
  check(await scalar("select public.trust_claim_deletion($1) value", [request]) === member, "Verified scopes permit narrowly scoped Auth deletion claim");
  check(await scalar("select public.trust_claim_deletion($1) value", [request]) === null, "Concurrent retry cannot claim same active lease");
  await scalar("select public.trust_finish_deletion($1,false) value", [request]);
  await db.exec("reset role");
  check(await scalar("select status value from public.privacy_requests where id=$1", [request]) === "blocked", "Auth failure is pending, not falsely complete");
  await actor(moderator);
  const metrics = await scalar("select public.research_operational_metrics() value");
  check(metrics.members === 1 && metrics.positiveExits === null && metrics.demoActivations === null, "Actual metric denominator and unavailable integration counts remain honest");
  console.log(`PASS: ${checks} local PostgreSQL migration/RLS/RPC assertions. This is NOT a hosted Supabase/Auth/storage or browser end-to-end test.`);
} finally { await db.close(); }
