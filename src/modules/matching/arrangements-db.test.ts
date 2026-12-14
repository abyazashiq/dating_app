/** Disposable PostgreSQL only: no env, remote database, tokens or provider claims. */
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readdir, readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { emptyArrangements } from "./arrangements";
import { allFeatureVersions, allQuestionVersions } from "@/src/modules/assessment";
import { initialFixture } from "@/scripts/initial-assessment-fixture";

async function main() {
  const db = new PGlite({ extensions: { pgcrypto } });
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema extensions;
      create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz default now(),raw_user_meta_data jsonb default '{}');
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create function auth.role() returns text language sql stable as $$ select 'authenticated'::text $$;
      grant usage on schema public,auth,extensions to anon,authenticated,service_role;
      grant execute on function auth.uid(),auth.role() to anon,authenticated,service_role;
      alter default privileges in schema public grant execute on functions to anon,authenticated,service_role;
      alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
      create schema storage;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      create table storage.objects(bucket_id text,name text,owner_id text);
      alter table storage.objects enable row level security;
    `);
    for (const file of (await readdir("supabase/migrations")).filter(f => f.endsWith(".sql")).sort()) {
      await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
    }
    const ids = ["00000000-0000-4000-8000-000000000001", "00000000-0000-4000-8000-000000000002"];
    await db.exec(`insert into public.invites(code_hash,expires_at,max_uses)
      values(encode(extensions.digest('local-only','sha256'),'hex'),now()+interval '1 day',5)`);
    for (const id of ids) {
      await db.query(`insert into auth.users(id,email,raw_user_meta_data) values($1,'fiction@example.invalid',$2::jsonb)`,
        [id, JSON.stringify({ dob: "1998-01-01", invite_code: "local-only", adult_attestation: true,
          terms_version: "2026-12-11", privacy_version: "2026-12-11" })]);
    }
    async function actor(id: string, role = "authenticated") {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
      await db.exec(`set role ${role}`);
    }
    async function scalar<T>(sql: string, args: unknown[] = []) {
      return (await db.query<{ v: T }>(sql, args)).rows[0].v;
    }
    await actor(ids[0]);
    const initial = await scalar<{ profileVersion: number }>("select public.get_own_arrangements() v");
    const declared = { ...emptyArrangements, household: ["equal_protected_careers"],
      finances: ["separate_discretionary_shared_bills"],
      relocation: [{ cityId: "pune", earliest: "2027-01-01", latest: "2027-06-01" }] };
    const saved = await scalar<{ profileVersion: number; declarations: unknown }>(
      "select public.set_own_arrangements($1::jsonb,$2) v", [JSON.stringify(declared), initial.profileVersion]);
    assert.equal(saved.profileVersion, initial.profileVersion + 1);
    assert.deepEqual(saved.declarations, declared);
    assert.deepEqual(await scalar("select declarations v from public.matching_arrangements"), declared);
    await assert.rejects(() => db.query("select public.set_own_arrangements($1::jsonb,$2)",
      [JSON.stringify(emptyArrangements), initial.profileVersion]), /STALE_STATE/);
    for (const bad of [
      { ...declared, household: ["invented"] }, { ...declared, user_id: ids[1] },
      { ...declared, relocation: [{ cityId: "pune", earliest: "2027-02-30", latest: "2027-06-01" }] },
      { ...declared, finances: ["joint_budget_personal_allowances", "joint_budget_personal_allowances"] },
    ]) await assert.rejects(() => db.query("select public.set_own_arrangements($1::jsonb,$2)",
      [JSON.stringify(bad), saved.profileVersion]), /INVALID_ARRANGEMENTS/);
    for (const sql of [
      "delete from public.matching_arrangements", "update public.matching_arrangements set updated_at=now()",
      `insert into public.matching_arrangements(user_id,declarations) values('${ids[1]}','{}')`,
    ]) await assert.rejects(() => db.query(sql), /permission denied/);
    const exported = await scalar<{ matchingArrangements: unknown }>("select public.trust_export_own_data() v");
    assert.deepEqual(exported.matchingArrangements, declared);
    await actor(ids[1]);
    assert.equal(await scalar("select count(*)::integer v from public.matching_arrangements"), 0);
    const other = await scalar<{ declarations: unknown }>("select public.get_own_arrangements() v");
    assert.deepEqual(other.declarations, emptyArrangements);
    await actor(ids[0], "service_role");
    assert.equal(await scalar("select count(*)::integer v from public.matching_arrangements"), 1, "Explicit service read grant");
    await actor(ids[0], "anon");
    await assert.rejects(() => db.query("select * from public.matching_arrangements"), /permission denied/);
    await assert.rejects(() => db.query("select public.get_own_arrangements()"), /permission denied/);
    await db.exec("reset role");
    assert.equal(await scalar("select public.matching_model_version() v"), "mutual-v8");
    for (const feature of allFeatureVersions) await db.query("insert into public.assessment_feature_definitions values($1,$2,$3)", [feature.id, feature.version, feature]);
    for (const question of allQuestionVersions) await db.query("insert into public.assessment_question_definitions values($1,$2,$3)", [question.id, question.version, question]);
    // All recommendation use-time gates, including private profile media, share
    // the authority; connection games/notifications use participant authorization.
    for (const name of ["internal_supply", "get_discovery", "refresh_discovery", "respond_recommendation", "list_outgoing_interests", "can_view_profile_media"]) {
      const definition = await scalar<string>("select pg_get_functiondef(oid) v from pg_proc where proname=$1", [name]);
      assert.match(definition, /matching_model_version/);
    }
    // Actual current/old-model and declaration-revision media authorization.
    for (const id of ids) {
      await db.query(`insert into public.member_profiles(user_id,display_name,city_id,bio,gender,intention,avatar_seed)
        values($1,'Fictional','bengaluru','','nonbinary','long-term','grove')`, [id]);
      await db.query(`insert into public.partner_preferences(user_id,min_age,max_age,genders,city_ids,intentions)
        values($1,18,80,array['nonbinary'],array['bengaluru'],array['long-term'])`, [id]);
      await db.query("update public.accounts set onboarding_complete=true,discovery_state='active' where id=$1", [id]);
      await db.query(`insert into public.matching_readiness(user_id,profile_version,ready)
        select id,profile_version,true from public.accounts where id=$1`, [id]);
      await db.query("insert into public.assessment_sessions(user_id,revision,snapshot) values($1,40,$2)", [id, initialFixture()]);
      const membership = await scalar<string>(`insert into public.memberships(user_id,plan_id,credits_granted,clock_started_at)
        values($1,'groundwork-v1',5,now()) returning id v`, [id]);
      await db.query(`insert into public.credit_entries(user_id,membership_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
        values($1,$2,$3,'grant',5,0,0)`, [id, membership, `arrangement-fixture:${id}`]);
    }
    const batch = await scalar<string>(`insert into public.recommendation_batches(user_id,profile_version)
      values($1,$2) returning id v`, [ids[0], saved.profileVersion]);
    const recommendation = await scalar<string>(`insert into public.recommendations(batch_id,user_id,candidate_id,rank,profile_versions,scores,model_version)
      values($1,$2,$3,1,jsonb_build_object('viewer',$4::integer,'candidate',0),'{}','mutual-v7') returning id v`,
      [batch, ids[0], ids[1], saved.profileVersion]);
    await actor(ids[0]);
    assert.equal(await scalar("select public.can_view_profile_media($1) v", [ids[1]]), false);
    assert.deepEqual(await scalar("select public.get_discovery() v"), []);
    await assert.rejects(() => db.query("select public.respond_recommendation($1,'interest')", [recommendation]), /STALE_STATE/);
    await db.exec("reset role");
    await db.query("update public.recommendations set model_version='mutual-v8' where batch_id=$1", [batch]);
    assert.equal(await scalar(`select expires_at =
      ((date_trunc('day',now() at time zone 'UTC')+interval '1 day') at time zone 'UTC') v
      from public.recommendations where id=$1`, [recommendation]), true, "Date-evaluated recommendations cannot outlive their UTC evaluation day");
    await actor(ids[0]);
    assert.equal(await scalar("select public.can_view_profile_media($1) v", [ids[1]]), true);
    assert.equal((await scalar<unknown[]>("select public.get_discovery() v")).length, 1);
    await db.query("select public.set_own_arrangements($1::jsonb,$2)", [JSON.stringify(emptyArrangements), saved.profileVersion]);
    assert.equal(await scalar("select public.can_view_profile_media($1) v", [ids[1]]), false, "Declaration edit invalidates prior recommendation/media authority");
    assert.deepEqual(await scalar("select public.get_discovery() v"), []);
    await assert.rejects(() => db.query("select public.respond_recommendation($1,'interest')", [recommendation]), /STALE_STATE/);
    // Restore declarations solely to test suspended own-export continuation.
    await db.query("select public.set_own_arrangements($1::jsonb,$2)", [JSON.stringify(declared), saved.profileVersion + 1]);
    await db.exec("reset role");
    await db.query("update public.accounts set status='suspended' where id=$1", [ids[0]]);
    await actor(ids[0]);
    assert.equal(await scalar("select count(*)::integer v from public.matching_arrangements"), 0);
    assert.deepEqual((await scalar<{ matchingArrangements: unknown }>("select public.trust_export_own_data() v")).matchingArrangements, declared);
    await assert.rejects(() => db.query("select public.set_own_arrangements($1::jsonb,$2)",
      [JSON.stringify(emptyArrangements), saved.profileVersion]), /NOT_FOUND/);
    await db.exec("reset role");
    await db.query("update public.accounts set status='deleted' where id=$1", [ids[0]]);
    assert.equal(await scalar("select count(*)::integer v from public.matching_arrangements"), 0, "Tombstone deletion purges immediately");
    await actor(ids[0]);
    await assert.rejects(() => db.query("select public.get_own_arrangements()"), /unavailable|NOT_FOUND/);
    console.log("PASS arrangements SQL: persisted round-trip, stale/invalid denial, owner/outsider/anon/service grants, export, model authority, suspended/deleted rights");
  } finally { await db.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
