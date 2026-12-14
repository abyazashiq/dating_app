/**
 * Disposable in-memory PostgreSQL smoke checks. No .env, network or persistent
 * database. This validates migrations/transactions locally, NOT hosted Supabase.
 */
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readdir, readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { allFeatureVersions, allQuestionVersions } from "../src/modules/assessment";
import { initialFixture } from "./initial-assessment-fixture";

async function main() {
  const db = new PGlite({ extensions: { pgcrypto } });
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema extensions;
      create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz default now(), raw_user_meta_data jsonb default '{}');
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid;
      $$;
      create function auth.role() returns text language sql stable as $$
        select coalesce(nullif(current_setting('request.jwt.claim.role',true),''),'authenticated');
      $$;
      grant usage on schema public,auth,extensions to anon,authenticated,service_role;
      grant execute on function auth.uid(),auth.role() to anon,authenticated,service_role;
      -- Match hosted projects with independent API-role defaults: revoking only
      -- PUBLIC is insufficient when anon already has a direct EXECUTE grant.
      alter default privileges in schema public grant execute on functions to anon,authenticated,service_role;
      -- Provider metadata fixtures only; no hosted Storage/API is simulated as passed.
      create schema storage;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      create table storage.objects(bucket_id text,name text,owner_id text);
      alter table storage.objects enable row level security;
    `);
    const files = (await readdir("supabase/migrations")).filter(f => f.endsWith(".sql")).sort();
    for (const name of files) {
      try { await db.exec(await readFile(`supabase/migrations/${name}`, "utf8")); }
      catch (error) { throw new Error(`Migration failed: ${name}`, { cause: error }); }
      console.log(`Applied ${name}`);
    }
    const anonymousFunctions = await db.query<{ name: string }>(`
      select p.proname as name from pg_proc p
      join pg_namespace n on n.oid=p.pronamespace
      where n.nspname='public' and has_function_privilege('anon',p.oid,'execute')
    `);
    assert.equal(anonymousFunctions.rows.length, 0, "No anonymous database RPC execution");
    const invite = "disposable-local-smoke-only";
    for (const feature of allFeatureVersions) await db.query("insert into public.assessment_feature_definitions values($1,$2,$3)", [feature.id, feature.version, feature]);
    for (const question of allQuestionVersions) await db.query("insert into public.assessment_question_definitions values($1,$2,$3)", [question.id, question.version, question]);
    await db.query(`insert into public.invites(code_hash,expires_at,max_uses)
      values(encode(extensions.digest($1,'sha256'),'hex'),now()+interval '1 day',20)`, [invite]);
    const users = Array.from({ length: 8 }, (_, i) => `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`);
    for (let i = 0; i < users.length; i++) {
      await db.query(`insert into auth.users(id,email,raw_user_meta_data) values($1,$2,$3::jsonb)`,
        [users[i], `smoke-${i}@example.invalid`, JSON.stringify({
          dob: "1998-01-01", invite_code: invite, adult_attestation: true,
          terms_version: "2026-12-11", privacy_version: "2026-12-11",
        })]);
      await db.query(`insert into public.member_profiles(user_id,display_name,city_id,bio,gender,intention,avatar_seed)
        values($1,$2,'bengaluru','Fictional local smoke profile','nonbinary','long-term','grove')`, [users[i], `Fictional ${i}`]);
      await db.query(`insert into public.partner_preferences(user_id,min_age,max_age,genders,city_ids,intentions)
        values($1,18,80,array['nonbinary'],array['bengaluru'],array['long-term'])`, [users[i]]);
      await db.query(`update public.accounts set onboarding_complete=true,profile_version=1,
        discovery_state=$2 where id=$1`, [users[i], i === 0 ? "eligible" : "active"]);
      await db.query(`insert into public.matching_readiness(user_id,profile_version,ready) values($1,1,true)`, [users[i]]);
      // Fixed-score transaction fixture still satisfies the real initial threshold.
      await db.query("insert into public.assessment_sessions(user_id,revision,snapshot) values($1,40,$2)", [users[i], initialFixture()]);
      if (i > 0) {
        const m = await db.query<{ id: string }>(`insert into public.memberships(user_id,plan_id,credits_granted,clock_started_at)
          values($1,'groundwork-v1',5,now()) returning id`, [users[i]]);
        await db.query(`insert into public.credit_entries(user_id,membership_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
          values($1,$2,$3,'grant',5,0,0)`, [users[i], m.rows[0].id, `smoke-grant:${users[i]}`]);
      }
    }
    // Fixed-score fixtures isolate concurrency/credit tests; not product ranking evidence.
    for (const a of users) for (const b of users) if (a !== b) {
      await db.query(`insert into public.matching_scores(user_id,candidate_id,profile_version,candidate_version,
        directional_a,directional_b,mutual,coverage,feasibility,rank_score,eligible,explanation)
        values($1,$2,1,1,.9,.9,.9,1,1,.93,true,'["Local smoke fixture"]')`, [a, b]);
    }
    async function actor(id: string, role = "authenticated") {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
      await db.exec(`set role ${role}`);
    }
    async function value<T>(sql: string, params: unknown[] = []): Promise<T> {
      const result = await db.query<{ value: T }>(sql, params);
      return result.rows[0].value;
    }
    await actor(users[0]);
    for (let i = 0; i < 5; i++) {
      assert.equal(await value<boolean>("select public.check_rate_limit($1,120) as value", [`arbitrary:${crypto.randomUUID()}`]), false);
    }
    assert.equal((await value<{ sufficient: boolean }>("select public.refresh_availability() as value")).sufficient, true);
    await assert.rejects(() => db.query("select public.get_discovery()"), /NOT_ACTIVATED/);
    const key = crypto.randomUUID();
    const order = await value<{ id: string }>("select public.create_demo_order('groundwork-v1',$1) as value", [key]);
    await db.exec("reset role");
    await db.query("update public.plans set active_days=31 where id='groundwork-v1'");
    await actor(users[0]);
    await db.query("select public.pay_demo_order($1,$2)", [order.id, crypto.randomUUID()]);
    await db.query("select public.pay_demo_order($1,$2)", [order.id, crypto.randomUUID()]);
    assert.deepEqual(await value("select public.membership_balance() as value"), { available: 5, reserved: 0, consumed: 0 });
    assert.equal((await db.query<{ active_days: number }>("select active_days from public.memberships")).rows[0].active_days, 90, "Purchased terms are immutable");
    console.log("PASS: availability, free discovery denial, repeated payment grants once");
    const cards = await value<Array<{ id: string; display_name: string }>>("select public.refresh_discovery() as value");
    assert.ok(cards.length >= 3 && cards.length <= 5);
    const first = cards[0], targetIndex = Number(first.display_name.split(" ")[1]), target = users[targetIndex];
    const pending = await value<{ connectionId: string | null }>("select public.respond_recommendation($1,'interest') as value", [first.id]);
    assert.equal(pending.connectionId, null);
    await actor(target);
    const reverse = await value<Array<{ id: string; display_name: string }>>("select public.refresh_discovery() as value");
    const reciprocal = reverse.find(r => r.display_name === "Fictional 0");
    assert.ok(reciprocal, "A reciprocal real recommendation is needed");
    const connected = await value<{ connectionId: string }>("select public.respond_recommendation($1,'interest') as value", [reciprocal.id]);
    assert.ok(connected.connectionId);
    const c = connected.connectionId;
    assert.deepEqual(await value("select public.membership_balance() as value"), { available: 4, reserved: 1, consumed: 0 });
    const messageId = crypto.randomUUID();
    await db.query("select public.send_message($1,$2,'A fictional hello')", [c, messageId]);
    await db.query("select public.send_message($1,$2,'A fictional hello')", [c, messageId]);
    assert.equal((await value<unknown[]>("select public.get_messages($1) as value", [c])).length, 1);
    await db.exec("reset role");
    await db.query("update public.credit_reservations set expires_at=now()-interval '1 day' where connection_id=$1", [c]);
    await actor(target);
    await db.query("select public.reconcile_reservations()");
    assert.deepEqual(await value("select public.membership_balance() as value"), { available: 5, reserved: 0, consumed: 0 });
    await assert.rejects(() => db.query("select public.qualify_connection($1,true)", [c]), /PARTICIPATION_REQUIRED/);
    await actor(users[0]);
    await db.query("select public.send_message($1,$2,'A reciprocal fictional reply')", [c, crypto.randomUUID()]);
    await actor(target);
    await db.query("select public.qualify_connection($1,true)", [c]);
    assert.deepEqual(await value("select public.membership_balance() as value"), { available: 5, reserved: 0, consumed: 0 });
    await actor(users[0]);
    await db.query("select public.qualify_connection($1,true)", [c]);
    assert.deepEqual(await value("select public.membership_balance() as value"), { available: 4, reserved: 0, consumed: 1 });
    console.log("PASS: independent interests, canonical connection, reserve, dedup chat, expiry release, bilateral requalification");
    await actor(users[7]);
    await assert.rejects(() => db.query("select public.get_connection($1)", [c]), /NOT_FOUND/);
    await assert.rejects(() => db.query("select public.get_messages($1)", [c]), /NOT_FOUND/);
    assert.equal((await db.query("select * from public.member_profiles")).rows.length, 1);
    assert.equal((await db.query<{ user_id: string }>("select * from public.credit_entries")).rows.every(row => row.user_id === users[7]), true);
    await assert.rejects(() => db.query("update public.accounts set role='admin' where id=$1", [users[7]]), /permission denied/);
    await actor(users[0]);
    await db.query("select public.close_connection($1)", [c]);
    await assert.rejects(() => db.query("select public.send_message($1,$2,'Blocked after close')", [c, crypto.randomUUID()]), /NOT_FOUND|CONNECTION_CLOSED/);
    console.log("PASS: third-account isolation, direct profile RLS, no role escalation, closed send denial");
    await db.exec("reset role");
    await db.query("update public.partner_preferences set city_ids=array['kolkata'] where user_id=$1", [users[7]]);
    await actor(users[7]);
    const noSupply = await value<{ sufficient: boolean; label: string }>("select public.refresh_availability() as value");
    assert.equal(noSupply.sufficient, false);
    assert.equal(noSupply.label.includes("Not enough"), true);
    await assert.rejects(() => db.query("select public.create_demo_order('groundwork-v1',$1)", [crypto.randomUUID()]), /INSUFFICIENT_SUPPLY/);
    assert.deepEqual(await value("select public.join_waitlist() as value"), { waiting: true });
    console.log("PASS: suppressed no-supply state, no checkout, persisted waitlist");
    await actor("", "service_role");
    const uploadId = crypto.randomUUID(), uploadPath = `${users[7]}/${crypto.randomUUID()}.jpg`;
    await db.query("select public.begin_profile_media_upload($1,$2,$3)", [uploadId, users[7], uploadPath]);
    const deletionId = await value<string>("select public.trust_begin_deletion($1) as value", [users[7]]);
    assert.equal(await value("select public.trust_media_intents_ready($1) as value", [deletionId]), false);
    assert.equal(await value("select public.trust_verify_storage_cleanup($1) as value", [deletionId]), false);
    assert.equal(await value("select public.trust_claim_deletion($1) as value", [deletionId]), null);
    await db.exec("reset role");
    await assert.rejects(() => db.query("delete from auth.users where id=$1", [users[7]]), /MEDIA_UPLOAD_CLEANUP_PENDING/);
    await actor(users[7]);
    await assert.rejects(() => db.query("select public.begin_profile_media_upload($1,$2,$3)", [crypto.randomUUID(), users[7], uploadPath]), /permission denied/);
    await actor("", "service_role");
    assert.equal(await value("select public.ack_profile_media_upload($1,'cleaned') as value", [uploadId]), true);
    assert.equal(await value("select public.trust_verify_storage_cleanup($1) as value", [deletionId]), true);
    console.log("PASS: in-flight upload blocks storage receipt/Auth cascade; worker acknowledgment is required; browser cannot forge intents");
    await actor(users[7]);
    assert.equal((await db.query("select * from public.member_profiles")).rows.length, 0);
    assert.equal(await value("select public.membership_balance() as value"), null);
    await assert.rejects(() => db.query("select public.record_outcome('exploring')"), /NOT_FOUND/);
    console.log("PASS: arbitrary counter scopes rejected; old deleted-account JWT cannot read private rows or mutate outcomes");
    await db.exec("reset role");
    await db.query("update public.memberships set active_seconds=90*86400,clock_started_at=null where user_id=$1", [users[6]]);
    await actor(users[6]);
    assert.equal((await value<{ available: number }>("select public.membership_balance() as value")).available, 0);
    const replacement = await value<{ id: string }>("select public.create_demo_order('groundwork-v1',$1) as value", [crypto.randomUUID()]);
    await db.query("select public.pay_demo_order($1,$2)", [replacement.id, crypto.randomUUID()]);
    assert.equal((await value<{ available: number }>("select public.membership_balance() as value")).available, 5);
    console.log("PASS: expired historical credits do not block replacement purchase; order delivery terms snapshotted");
    await db.exec("reset role");
    await db.query(`insert into public.feature_states(user_id,feature_id,state) values
      ($1,'life.leisure.interest_set','{"value":["painting","hiking"],"visibility":"shareable","confirmed":true,"conflict":false}'),
      ($1,'world.belief.self_declared_belief','{"value":"Private belief","visibility":"shareable","confirmed":true}'),
      ($1,'life.routine.weekend_pattern','{"value":"Private weekend","visibility":"private","confirmed":true}')`, [users[6]]);
    await actor(users[6]);
    const preview = await value<{ profileVersion: number; sharedStory: unknown[]; availableStory: unknown[] }>("select public.get_own_profile_preview() as value");
    assert.deepEqual(preview.sharedStory, [], "Sharing for matching alone is not publishing");
    assert.deepEqual(preview.availableStory, [{ topic: "Interests", position: ["painting", "hiking"] }], "Restricted/private states never enter preview options");
    const published = await value<{ profileVersion: number; sharedStory: unknown[] }>("select public.set_public_story(true,$1) as value", [preview.profileVersion]);
    assert.equal(published.profileVersion, preview.profileVersion + 1);
    assert.deepEqual(published.sharedStory, preview.availableStory);
    await assert.rejects(() => db.query("select public.set_public_story(false,$1)", [preview.profileVersion]), /STALE_STATE/);
    const hidden = await value<{ sharedStory: unknown[] }>("select public.set_public_story(false,$1) as value", [published.profileVersion]);
    assert.deepEqual(hidden.sharedStory, []);
    await actor(users[5]);
    await assert.rejects(() => db.query("select public.internal_public_story($1,true)", [users[6]]), /permission denied/);
    assert.equal(await value<string>("select public.matching_model_version() as value"), "mutual-v8");
    console.log("PASS: private/allowed public preview, separate publish consent, stale-version denial and internal-helper isolation");
    await db.exec("reset role");
    await db.query("update public.matching_allocation_config set recipient_weekly_cap=5");
    const exposedViewers = [users[0], users[1], users[2], users[3], users[6]];
    for (const viewer of exposedViewers) {
      const batch = crypto.randomUUID();
      await db.query("insert into public.recommendation_batches(id,user_id,profile_version) values($1,$2,1)", [batch, viewer]);
      await db.query(`insert into public.recommendations(batch_id,user_id,candidate_id,rank,profile_versions,scores)
        values($1,$2,$3,1,'{"viewer":1,"candidate":1}','{"mutual":0.9,"coverage":1,"feasibility":1}')`, [batch, viewer, users[4]]);
    }
    await db.query("update public.matching_scores set rank_score=.999 where user_id=$1 and candidate_id=$2", [users[5], users[4]]);
    await actor(users[5]);
    const limited = await value<Array<{ display_name: string }>>("select public.refresh_discovery() as value");
    assert.equal(limited.some(card => card.display_name === "Fictional 4"), false, "Recipient exposure cap applies even to strongest score");
    await assert.rejects(() => db.query("update public.matching_allocation_config set recipient_weekly_cap=1000"), /permission denied/);
    console.log("PASS: bounded recipient exposure and no browser allocation-config writes");
    await db.exec("reset role");
    assert.equal(await value("select public.internal_candidate_allocatable($1,$2) as value", [users[5], users[4]]), false);
    assert.equal(await value("select public.internal_candidate_allocatable($1,$2) as value", [users[0], users[4]]), true, "Previously exposed viewer is not new reach");
    const oldModel = crypto.randomUUID(), oldBatch = crypto.randomUUID();
    await db.query("insert into public.recommendation_batches(id,user_id,profile_version) values($1,$2,1)", [oldBatch, users[5]]);
    await db.query(`insert into public.recommendations(id,batch_id,user_id,candidate_id,rank,profile_versions,scores,model_version)
      values($1,$2,$3,$4,1,'{"viewer":1,"candidate":1}','{"mutual":0.9,"coverage":1,"feasibility":1}','mutual-v4')`,
      [oldModel, oldBatch, users[5], users[4]]);
    await actor(users[5]);
    assert.equal(await value("select public.can_view_profile_media($1) as value", [users[4]]), false, "Old scoring model cannot authorize a known photo ID");
    await db.exec("reset role");
    await db.query("update public.recommendations set model_version=public.matching_model_version() where id=$1", [oldModel]);
    await actor(users[5]);
    assert.equal(await value("select public.can_view_profile_media($1) as value", [users[4]]), true, "Current authorized recommendation allows media");
    await db.exec("reset role");
    await db.query("update public.recommendations set status='interested' where id=$1", [oldModel]);
    await db.query("insert into public.interests(user_id,target_id,recommendation_id,status) values($1,$2,$3,'pending')", [users[5], users[4], oldModel]);
    assert.equal(await value("select public.internal_candidate_allocatable($1,$2) as value", [users[5], users[4]]), false, "Current pending interest is not reallocated");
    console.log("PASS: distinct-viewer caps, shared allocatability and old-model photo denial");
  } finally { await db.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
