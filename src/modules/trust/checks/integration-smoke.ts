/**
 * Disposable full-schema PostgreSQL checks. Supabase Auth/session/storage shapes
 * are local fixtures, NOT a hosted Auth or Storage API integration test.
 */
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

async function main() {
  const db = new PGlite({ extensions: { pgcrypto } });
  let assertions = 0;
  const check = (condition: unknown, message: string) => { assert.ok(condition, message); assertions++; };
  const users = Array.from({ length: 10 }, (_, i) => `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`);
  const [a, b, c, d, e, f, g, h, moderator, admin] = users;
  const memberships = new Map<string, string>();
  const scalar = async <T,>(sql: string, values: unknown[] = []) =>
    (await db.query<{ value: T }>(sql, values)).rows[0].value;
  async function actor(id: string, role = "authenticated") {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
    await db.exec(`set role ${role}`);
  }
  async function denied(sql: string, values: unknown[] = [], pattern?: RegExp) {
    if (pattern) await assert.rejects(() => db.query(sql, values), pattern);
    else await assert.rejects(() => db.query(sql, values));
    assertions++;
  }
  async function connection(x: string, y: string, withGame = false) {
    await db.exec("reset role");
    const id = await scalar<string>(`insert into public.connections(user_low,user_high,cohort)
      values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid),'evaluation') returning id as value`, [x, y]);
    await db.query("insert into public.connection_members(connection_id,user_id) values($1,$2),($1,$3)", [id, x, y]);
    await db.query("select public.internal_reserve($1,$2),public.internal_reserve($3,$2)", [x, id, y]);
    let game: string | undefined;
    if (withGame) {
      game = await scalar<string>(`insert into public.game_sessions(connection_id,created_by,mechanic,stage,request_id)
        values($1,$2,'mind','active',gen_random_uuid()) returning id as value`, [id, x]);
      await db.query("insert into public.game_participants(session_id,user_id,consent) values($1,$2,true),($1,$3,true)", [game, x, y]);
      await db.query(`insert into public.game_rounds(session_id,ordinal,template_id,snapshot)
        values($1,1,'mind-window','{}')`, [game]);
    }
    return { id, game };
  }
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema extensions; create schema storage;
      create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz default now(),raw_user_meta_data jsonb default '{}');
      create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id) on delete cascade);
      create table auth.refresh_tokens(id bigint primary key,user_id text);
      create table storage.objects(bucket_id text,name text,owner_id text,primary key(bucket_id,name));
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create function auth.role() returns text language sql stable as $$
        select coalesce(nullif(current_setting('request.jwt.claim.role',true),''),'authenticated') $$;
      grant usage on schema public,auth,extensions to anon,authenticated,service_role;
      grant execute on function auth.uid(),auth.role() to anon,authenticated,service_role;
    `);
    for (const file of (await readdir("supabase/migrations")).filter(f => f.endsWith(".sql")).sort()) {
      await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
    }
    check(true, "All actual migrations apply in dependency order");
    const invite = "disposable-trust-integration";
    await db.query(`insert into public.invites(code_hash,expires_at,max_uses)
      values(encode(extensions.digest($1,'sha256'),'hex'),now()+interval '1 day',20)`, [invite]);
    for (let i = 0; i < users.length; i++) {
      const u = users[i];
      await db.query("insert into auth.users(id,email,raw_user_meta_data) values($1,$2,$3)", [
        u, `fixture-${i}@example.invalid`, JSON.stringify({
          dob: "1998-01-01", invite_code: invite, adult_attestation: true,
          terms_version: "2026-12-11", privacy_version: "2026-12-11",
        }),
      ]);
      await db.query(`update public.accounts set onboarding_complete=true,profile_version=1,
        discovery_state='active',role=$2 where id=$1`, [u, u === moderator ? "moderator" : u === admin ? "admin" : "member"]);
      await db.query(`insert into public.member_profiles values($1,$2,'bengaluru','Authored fixture','nonbinary','long-term','grove')`,
        [u, `Fixture ${String.fromCharCode(65 + i)}`]);
      await db.query(`insert into public.partner_preferences values($1,18,80,array['nonbinary'],array['bengaluru'],array['long-term'])`, [u]);
      if (i < 8) {
        const order = await scalar<string>(`insert into public.orders(user_id,plan_id,plan_version,amount_paise,credits,active_days,status,request_key)
          values($1,'groundwork-v1',1,59900,5,90,'succeeded',gen_random_uuid()) returning id as value`, [u]);
        await db.query(`insert into public.payments(order_id,user_id,provider_reference,status) values($1,$2,$3,'succeeded')`, [order, u, `demo:${order}`]);
        const membership = await scalar<string>(`insert into public.memberships(user_id,order_id,plan_id,credits_granted,clock_started_at)
          values($1,$2,'groundwork-v1',5,now()-interval '10 minutes') returning id as value`, [u, order]);
        memberships.set(u, membership);
        await db.query(`insert into public.credit_entries(user_id,membership_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
          values($1,$2,$3,'grant',5,0,0)`, [u, membership, `fixture-grant:${u}`]);
      }
    }
    await actor(a);
    await denied("select public.trust_block($1)", [c], /target unavailable/);
    await denied("select public.trust_report($1,'other')", [c], /target unavailable/);
    await denied("select public.internal_trust_close($1,false)", [crypto.randomUUID()], /permission denied/);
    await denied("select public.trust_purge_known_scopes($1)", [crypto.randomUUID()], /permission denied/);
    // A delivered recommendation is also an authorized context, without consent
    // to connect; a reverse-only recommendation does not authorize the viewer.
    await db.exec("reset role");
    const batch = await scalar<string>("insert into public.recommendation_batches(user_id,profile_version) values($1,1) returning id as value", [a]);
    await db.query(`insert into public.recommendations(batch_id,user_id,candidate_id,rank,profile_versions,scores)
      values($1,$2,$3,1,'{"viewer":1,"candidate":1}','{}')`, [batch, a, c]);
    await actor(c);
    await denied("select public.trust_report($1,'other')", [a], /target unavailable/);
    await actor(a);
    check(!!await scalar("select public.trust_report($1,'other') as value", [c]), "Delivered recommendation permits reporting");

    const first = await connection(a, b, true);
    await actor(a);
    const report = await scalar<string>("select public.trust_report($1,'harassment','minimal','selected evidence') as value", [b]);
    const block = await scalar<string>("select public.trust_block($1) as value", [b]);
    check(block === await scalar("select public.trust_block($1) as value", [b]), "Repeated block idempotent");
    await db.exec("reset role");
    check(await scalar("select state as value from public.connections where id=$1", [first.id]) === "blocked", "Block closes connection synchronously");
    check(await scalar("select stage as value from public.game_sessions where id=$1", [first.game]) === "closed", "Block closes activities synchronously");
    check(Number(await scalar("select count(*) as value from public.credit_entries where connection_id=$1 and kind='release'", [first.id])) === 2, "Exactly two releases despite repeated block");
    for (const u of [a, b]) {
      await actor(u);
      const balance = await scalar<{ available: number; reserved: number; consumed: number }>("select public.membership_balance() as value");
      check(balance.available === 5 && balance.reserved === 0 && balance.consumed === 0, "Both unconsumed reservations released");
      await denied("select public.send_message($1,$2,'not allowed')", [first.id, crypto.randomUUID()]);
      await denied("select public.get_game($1)", [first.game]);
    }
    await actor(a);
    await db.query("select public.trust_unblock($1)", [b]);
    await denied("select public.get_connection($1)", [first.id], /NOT_FOUND/);
    check(!await scalar("select public.trust_pair_allowed($1,$2) as value", [b, c]), "Cannot probe someone else's pair");
    await actor(moderator);
    const cases = await scalar<Array<{ id: string; connections: unknown[] }>>("select public.trust_moderation_cases() as value");
    check(cases.some(q => q.id === report && q.connections.length === 1), "Staff see only reported connection context");

    const second = await connection(c, d, true);
    // Force the authoritative release to fail: the entire block must roll back.
    await db.exec(`create function public.fixture_release_failure() returns trigger language plpgsql as $$
      begin raise exception 'fixture release failure'; end $$;
      create trigger fixture_release_failure before update on public.credit_reservations
      for each row execute function public.fixture_release_failure();`);
    await actor(d);
    await denied("select public.trust_block($1)", [c], /fixture release failure/);
    await db.exec("reset role");
    check(Number(await scalar("select count(*) as value from public.blocks where blocker_id=$1 and blocked_id=$2", [d, c])) === 0, "Release failure rolls back block insert");
    check(await scalar("select state as value from public.connections where id=$1", [second.id]) === "reserved", "Release failure rolls back closure");
    await db.exec("drop trigger fixture_release_failure on public.credit_reservations; drop function public.fixture_release_failure()");
    await actor(d);
    const restrictCase = await scalar<string>("select public.trust_report($1,'unsafe_behavior','minimal','selected') as value", [c]);
    await actor(moderator);
    await db.query("select public.trust_moderate($1,'restrict','Reviewed selected evidence',1)", [restrictCase]);
    await db.exec("reset role");
    check(await scalar("select state as value from public.connections where id=$1", [second.id]) === "closed", "Restrict closes pair atomically");
    check(await scalar("select status as value from public.memberships where user_id=$1", [c]) === "paused", "Restrict stops delivery clock");
    check(await scalar("select clock_started_at as value from public.memberships where user_id=$1", [c]) === null, "Stopped clock has no running interval");
    await actor(moderator);
    await denied("select public.trust_moderate($1,'restore','Reviewed selected evidence',1)", [restrictCase], /case changed/);
    await db.query("select public.trust_moderate($1,'restore','Reviewed selected evidence',2)", [restrictCase]);
    await db.exec("reset role");
    check(await scalar("select discovery_state as value from public.accounts where id=$1", [c]) === "paused", "Restore does not resume discovery");
    check(await scalar("select state as value from public.connections where id=$1", [second.id]) === "closed", "Restore never reopens closed pair");

    const third = await connection(e, f);
    await actor(f);
    const suspendCase = await scalar<string>("select public.trust_report($1,'scam') as value", [e]);
    await actor(moderator);
    await db.query("select public.trust_moderate($1,'suspend','Reviewed selected evidence',1)", [suspendCase]);
    await actor(e);
    await denied("select public.trust_update_settings(true,false,false)", [], /not authorized/);
    await actor(moderator);
    await db.query("select public.trust_moderate($1,'restore','Reviewed selected evidence',2)", [suspendCase]);
    await db.exec("reset role");
    check(await scalar("select state as value from public.connections where id=$1", [third.id]) === "closed", "Suspension released and closed connection");

    // Focus/explicit resume exercise the existing authoritative discovery RPC.
    await actor(f);
    await db.query("select public.trust_update_settings(false,true,false)");
    await db.exec("reset role");
    check(await scalar("select status as value from public.memberships where user_id=$1", [f]) === "paused", "Focus pauses membership");
    const elapsed = Number(await scalar("select active_seconds as value from public.memberships where user_id=$1", [f]));
    check(elapsed >= 600, "Focus accrues elapsed delivery time, not zeroing it");
    await actor(f);
    await db.query("select public.trust_update_settings(false,false,false)");
    await db.exec("reset role");
    check(await scalar("select status as value from public.memberships where user_id=$1", [f]) === "paused", "Clearing focus alone does not resume");
    await actor(f);
    await db.query("select public.set_discovery_mode('active')");
    await db.exec("reset role");
    check(await scalar("select status as value from public.memberships where user_id=$1", [f]) === "active", "Explicit discovery resume restarts membership");

    const fourth = await connection(g, h, true);
    for (const u of [g, h]) { await actor(u); await db.query("select public.send_message($1,$2,'Fictional reciprocal participation')", [fourth.id, crypto.randomUUID()]); }
    for (const u of [g, h]) { await actor(u); await db.query("select public.qualify_connection($1,true)", [fourth.id]); }
    await actor(g);
    const consumedCase = await scalar<string>("select public.trust_report($1,'harassment','Fixture G details','Fixture G selected evidence') as value", [h]);
    await actor(moderator);
    await db.query("select public.trust_restore_credit($1,$2,'Adjudicated selected evidence',1)", [consumedCase, fourth.id]);
    await db.exec("reset role");
    check((await scalar<{ consumed: number }>("select public.internal_balance($1) as value", [g])).consumed === 0, "Adjudicated reporter consumed credit restored");
    check((await scalar<{ consumed: number }>("select public.internal_balance($1) as value", [h])).consumed === 1, "Partner's consumed credit not silently restored");
    await actor(moderator);
    await denied("select public.trust_restore_credit($1,$2,'Adjudicated selected evidence',2)", [consumedCase, fourth.id], /no consumed credit/);
    await db.exec("reset role");
    check(Number(await scalar("select count(*) as value from public.moderation_actions where report_id=$1 and action='restore_credit'", [consumedCase])) === 1, "Credit restoration audited once");

    // Own data across exact M02/M03 schemas; partner markers must never appear.
    await db.query(`insert into public.assessment_question_definitions values('fixture-question',1,'{}')`);
    for (const u of [g, h]) {
      await db.query(`insert into public.assessment_sessions(user_id,snapshot) values($1,$2)`, [u, JSON.stringify({ revision: 1, own: u === g ? "OWN_ASSESSMENT" : "PARTNER_SECRET" })]);
      await db.query(`insert into public.assessment_response_revisions values(gen_random_uuid(),$1,'fixture-question',1,'{"own":"response"}',now())`, [u]);
      await db.query(`insert into public.assessment_evidence values('fixture-evidence',$1,'fixture-feature','{}')`, [u]);
      await db.query(`insert into public.assessment_operations values($1,gen_random_uuid(),'{"fingerprint":"local"}',1)`, [u]);
      await db.query(`insert into public.assessment_events(user_id,profile_version) values($1,1)`, [u]);
      await db.query(`insert into public.assessment_topic_consents(user_id,purpose) values($1,'optional-fixture')`, [u]);
      await db.query(`insert into public.feature_states values($1,'fixture-feature','{"own":"state"}')`, [u]);
      await db.query(`insert into public.feature_corrections(user_id,feature_id,correction) values($1,'fixture-feature','{}')`, [u]);
    }
    const priorOwnMessages = Number(await scalar("select count(*) as value from public.messages where sender_id=$1", [g]));
    await db.query(`insert into public.messages(connection_id,sender_id,client_message_id,body)
      values($1,$2,gen_random_uuid(),$3),($1,$4,gen_random_uuid(),'PARTNER_PRIVATE_MESSAGE')`,
      [fourth.id, g, `Hello Fixture H, write person@example.invalid or +91 98765 43210. ${h}`, h]);
    await db.query(`insert into public.messages(connection_id,sender_id,client_message_id,body)
      select $1,$2,gen_random_uuid(),'Own persisted message '||n from generate_series(1,1001) n`, [fourth.id, g]);
    await actor(g);
    const exported = await scalar<{ status: string; sections: { ownMessages: unknown[] }; unavailable: string[] }>("select public.trust_export_own_data() as value");
    check(exported.status === "complete" && exported.unavailable.length === 0, "All known export adapters complete");
    check(exported.sections.ownMessages.length === priorOwnMessages + 1002, "Own export is not silently truncated at 1,000 rows");
    const serialized = JSON.stringify(exported);
    check(serialized.includes("OWN_ASSESSMENT") && !serialized.includes("PARTNER_SECRET"), "Only own assessment exported");
    check(!serialized.includes("PARTNER_PRIVATE_MESSAGE") && !serialized.includes(h) && !serialized.includes(fourth.id), "No partner message/UUID or connection identifier in export");
    check(!serialized.toLowerCase().includes("fixture h") && !serialized.includes("person@example.invalid") && !serialized.includes("98765"), "Own text identifiers redacted");
    await db.query("select public.trust_export_own_data()");
    await denied("select public.trust_export_own_data()", [], /rate limited/);
    await actor(c);
    for (let i = 0; i < 10; i++) await db.query("select public.trust_update_settings(true,false,false)");
    await denied("select public.trust_update_settings(true,false,false)", [], /rate limited/);
    await actor(a);
    await denied("select public.research_operational_metrics()", [], /not authorized/);
    await db.exec("reset role");
    await db.query("update public.accounts set discovery_state='exited' where id in($1,$2,$3)", [c, d, e]);
    await db.query("insert into public.outcomes(user_id,category) values($1,'found_connection'),($2,'dissatisfied')", [c, e]);
    await db.query("update public.accounts set last_active=now()-interval '31 days' where id=$1", [b]);
    await actor(moderator);
    const metrics = await scalar<Record<string, number>>("select public.research_operational_metrics() as value");
    check(metrics.members === 8 && metrics.demoActivations === 8 && metrics.payingCohortDenominator === 8, "Actual membership/payment denominators counted");
    check(metrics.mutualInterests === 4 && metrics.qualifiedIntroductions === 1, "Actual connection/qualification metrics");
    check(metrics.positiveExits === 1 && metrics.dissatisfiedExits === 1 && metrics.exitedOutcomeUnknown === 1 && metrics.inactive30Days === 1, "Explicit outcomes, unknown exits and inactivity distinguished");

    const fifth = await connection(g, d);
    await db.exec("reset role");
    const portrait = `${g}/${crypto.randomUUID()}.jpg`;
    await db.query(`insert into storage.objects values('profile-media',$1,$2),('files',$3,$2),('profile-media',$4,$5),('profile-media',$6,$5)`,
      [portrait, g, `${g}/note.txt`, `${h}/keep.png`, h, `${g}/foreign-owned.png`]);
    await db.query(`insert into public.media(user_id,path,mime_type,size_bytes) values($1,$2,'image/jpeg',100)`, [g, portrait]);
    await db.query("insert into auth.sessions values(gen_random_uuid(),$1),(gen_random_uuid(),$2)", [g, h]);
    await db.query("insert into auth.refresh_tokens values(1,$1),(2,$2)", [g, h]);
    await actor(g);
    await denied("select public.trust_begin_deletion($1)", [g], /permission denied/);
    await actor("", "service_role");
    const request = await scalar<string>("select public.trust_begin_deletion($1) as value", [g]);
    await db.exec("reset role");
    check(await scalar("select status as value from public.accounts where id=$1", [g]) === "deleted", "Deletion immediately hides account");
    check(await scalar("select state as value from public.connections where id=$1", [fifth.id]) === "closed", "Deletion closes introductions before purge");
    check((await scalar<{ reserved: number; available: number }>("select public.internal_balance($1) as value", [d])).available === 5, "Deletion releases partner's unconsumed reservation");
    await actor(g);
    await denied("select public.trust_update_settings(true,false,false)", [], /not authorized/);
    await actor("", "service_role");
    const purge = await scalar<{ missingScopes: string[] }>("select public.trust_purge_known_scopes($1) as value", [request]);
    check(purge.missingScopes.sort().join(",") === "sessions,storage", "Exact assessment/inference cleanup verifies; only real external scopes pending");
    await db.exec("reset role");
    check(Number(await scalar("select count(*) as value from public.assessment_sessions where user_id=$1", [g])) === 0, "Assessment erased");
    check(Number(await scalar("select count(*) as value from public.feature_states where user_id=$1", [g])) === 0, "Inference erased");
    check(Number(await scalar("select count(*) as value from public.messages where sender_id=$1", [g])) === 0, "Own chat erased");
    check(Number(await scalar("select count(*) as value from public.orders where user_id=$1", [g])) === 0, "Demo payment records erased");
    check(Number(await scalar("select count(*) as value from auth.users where id=$1", [g])) === 1, "Auth not falsely deleted before external scope verification");
    const retained = await db.query<{ notes: string; evidence: string; reporter_id: string | null }>("select notes,evidence,reporter_id from public.reports where id=$1", [consumedCase]);
    check(retained.rows[0].notes === "" && retained.rows[0].evidence === "" && retained.rows[0].reporter_id === null, "Retained safety case pseudonymized and prose erased");
    await actor("", "service_role");
    check(await scalar("select public.trust_claim_deletion($1) as value", [request]) === null, "Auth deletion claim waits for storage/sessions");
    check(await scalar("select public.trust_verify_storage_cleanup($1) as value", [request]) === false, "Storage receipt refused while physical object metadata remains");
    check(await scalar("select public.trust_revoke_deletion_sessions($1) as value", [request]) === true, "Scoped session retry verifies erasure");
    const manifest = await scalar<{ objects: unknown[] }>("select public.trust_deletion_storage_manifest($1) as value", [request]);
    check(manifest.objects.length === 2, "Manifest contains only deletion subject's owned objects");
    // Simulates successful external Storage API removal in this LOCAL fixture.
    // Production code uses admin.storage.remove, never direct metadata DELETE.
    await db.exec("reset role");
    await db.query("delete from storage.objects where owner_id=$1", [g]);
    check(Number(await scalar("select count(*) as value from auth.sessions where user_id=$1", [h])) === 1, "Other member's sessions preserved");
    await actor("", "service_role");
    check(await scalar("select public.trust_verify_storage_cleanup($1) as value", [request]) === true, "Storage receipt only after verified absence");
    const finished = await scalar<{ missingScopes: string[] }>("select public.trust_purge_known_scopes($1) as value", [request]);
    check(finished.missingScopes.length === 0, "All 11 cleanup scopes actually verified");
    check(await scalar("select public.trust_claim_deletion($1) as value", [request]) === g, "Claim authorizes only the erased subject");
    check(await scalar("select public.trust_claim_deletion($1) as value", [request]) === null, "Active lease cannot be claimed twice");
    // Simulates successful external Auth admin deletion/verification, not an SDK
    // network test. The production module additionally calls getUserById.
    await db.exec("reset role");
    await db.query("delete from auth.users where id=$1", [g]);
    await actor("", "service_role");
    check(await scalar("select public.trust_finish_deletion($1,true) as value", [request]) === true, "Verified Auth stage can finish job");
    await db.exec("reset role");
    check(await scalar("select subject_id as value from public.privacy_requests where id=$1", [request]) === null, "Completed receipt no longer retains subject identifier");
    check(Number(await scalar("select count(*) as value from public.accounts where id=$1", [g])) === 0, "Auth cascade removes tombstone");
    check(Number(await scalar("select count(*) as value from public.member_profiles where user_id=$1", [h])) === 1, "Other member's private profile preserved");
    check(Number(await scalar("select count(*) as value from storage.objects where owner_id=$1", [h])) === 2, "Other member's objects preserved, even one with a misleading subject prefix");
    console.log(`PASS: ${assertions} trust integration SQL assertions over actual migrations. External Auth/Storage operations are local fixtures, NOT hosted verification.`);
  } finally { await db.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
