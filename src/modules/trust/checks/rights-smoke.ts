/** Disposable PostgreSQL only: no hosted Auth/Storage or browser claims. */
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";

async function main() {
  const db = new PGlite({ extensions: { pgcrypto } });
  let checks = 0;
  const check = (condition: unknown, message: string) => { assert.ok(condition, message); checks++; };
  const ids = Array.from({ length: 5 }, (_, n) => `10000000-0000-4000-8000-${String(n + 1).padStart(12, "0")}`);
  const value = async <T,>(sql: string, args: unknown[] = []) => (await db.query<{ value: T }>(sql, args)).rows[0].value;
  async function actor(id: string) {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
    await db.exec("set role authenticated");
  }
  async function denied(sql: string, args: unknown[] = []) { await assert.rejects(() => db.query(sql, args)); checks++; }
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema extensions;
      create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz default now(),raw_user_meta_data jsonb default '{}');
      create function auth.uid() returns uuid language sql stable as
        $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      create function auth.role() returns text language sql stable as $$select 'authenticated'::text$$;
      grant usage on schema public,auth,extensions to anon,authenticated,service_role;
      grant execute on function auth.uid(),auth.role() to anon,authenticated,service_role;
      create schema storage;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      create table storage.objects(bucket_id text,name text,owner_id text);
      alter table storage.objects enable row level security;
    `);
    for (const file of (await readdir("supabase/migrations")).filter(f => f.endsWith(".sql") && f < "20261211121000").sort()) {
      await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
    }
    await db.exec("alter table auth.users disable trigger identity_signup");
    for (const id of ids) {
      await db.query("insert into auth.users(id) values($1)", [id]);
      await db.query("insert into public.accounts(id,dob) values($1,'1998-01-01')", [id]);
    }
    await db.query("update public.accounts set role='admin' where id=$1", [ids[3]]);
    await db.query("update public.accounts set cohort='outsider' where id=$1", [ids[4]]);
    // A legacy grant must never override a real research withdrawal.
    await db.query("insert into public.consents(user_id,purpose,version) values($1,'research','2026-12-11')", [ids[0]]);
    await db.query("insert into public.research_consent(user_id,version,active) values($1,'2026-12-11',false)", [ids[0]]);
    await db.exec(await readFile("supabase/migrations/20261211121000_consent_rights.sql", "utf8"));
    for (const file of (await readdir("supabase/migrations")).filter(f => f.endsWith(".sql") && f > "20261211121000_consent_rights.sql").sort()) {
      await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
    }
    check(await value("select active value from public.research_consent where user_id=$1", [ids[0]]) === false, "Backfill does not resurrect consent");
    check(await value("select count(*)::int value from public.consents where purpose='research'") === 0, "No duplicate research authority");
    await actor(ids[0]);
    check((await value<{ id: string }>("select public.privacy_own_actor() value")).id === ids[0], "Own verified rights projection");
    await db.query("select public.identity_set_consent('research','2026-12-11',true)");
    check((await value<{ current: { active: boolean } }>("select public.privacy_research_consent() value")).current.active, "Legacy API writes real research authority");
    await db.query("select public.research_set_consent(false,'2026-12-11')");
    check((await value<{ current: { active: boolean }; history: unknown[] }>("select public.privacy_research_consent() value")).history.length === 3, "Both paths append same history");
    await denied("select public.identity_set_consent('sensitive_topics','2026-12-11',false)");
    const activeExport = await value<{ sections: { account: { id: string } } }>("select public.trust_export_own_data() value");
    check(activeExport.sections.account.id === ids[0], "Active own export only");
    await db.query("select public.trust_record_export()");
    await denied("select public.privacy_admin_deletions()");
    await denied("select public.privacy_admin_retention()");
    await db.exec("reset role");
    await db.query("insert into public.reports(reporter_id,target_id,cohort,category) values($1,$2,'evaluation','other')", [ids[1], ids[0]]);
    await db.query("insert into public.trust_restrictions(user_id,report_id) select $1,id from public.reports limit 1", [ids[0]]);
    await actor(ids[0]);
    check(!await value("select public.trust_actor_can_interact($1) value", [ids[0]]), "Restricted dating guard remains denied");
    check((await value<{ sections: { account: { id: string } } }>("select public.trust_export_own_data() value")).sections.account.id === ids[0], "Restricted own export");
    await db.exec("reset role");
    await db.query("update public.accounts set status='suspended' where id=$1", [ids[0]]);
    await db.query("update public.rate_limits set window_start=now()-interval '2 minutes' where user_id=$1", [ids[0]]);
    await actor(ids[0]);
    check((await value<{ id: string }>("select public.privacy_own_actor() value")).id === ids[0], "Suspended rights access");
    check((await db.query("select * from public.accounts")).rows.length === 0, "Suspended direct dating account reads remain denied");
    check((await value<{ sections: { account: { id: string } } }>("select public.trust_export_own_data() value")).sections.account.id === ids[0], "Suspended export full path");
    await db.query("select public.research_set_consent(false,'2026-12-11')");
    await denied("select public.research_set_consent(true,'2026-12-11')");
    await denied("select public.trust_block($1)", [ids[1]]);
    check((await value<unknown[]>("select public.privacy_own_requests() value")).length === 1, "Suspended own request status");
    check((await db.query("select * from public.research_consent")).rows.length === 1, "Suspended own consent RLS");
    await actor(ids[1]);
    check((await value<unknown[]>("select public.privacy_own_requests() value")).length === 0, "Other member cannot read subject requests");
    check((await db.query("select * from public.research_consent")).rows.length === 0, "Other member cannot read consent");
    await actor(ids[4]);
    await denied("select public.privacy_own_actor()");
    await denied("select public.trust_export_own_data()");
    await db.exec("reset role");
    const intent = crypto.randomUUID();
    await db.query("insert into public.media_upload_intents(id,user_id,path,state) values($1,$2,$3,'uncertain')",
      [intent, ids[0], `${ids[0]}/${intent}.jpg`]);
    const request = await value<string>("select public.trust_begin_deletion($1) value", [ids[0]]);
    check(!!request, "Suspended deletion begins via service-only SQL helper");
    check(!await value("select public.trust_media_intents_ready($1) value", [request]), "Uncertain upload blocks erasure despite hidden account");
    await actor(ids[0]);
    await denied("select public.privacy_own_actor()");
    await denied("select public.trust_export_own_data()");
    await denied("select public.research_set_consent(false,'2026-12-11')");
    await denied("select public.privacy_own_requests()");
    await denied("select public.trust_begin_deletion($1)", [ids[1]]);
    check((await db.query("select * from public.member_profiles")).rows.length === 0, "Deleted stale JWT has no profile read");
    await actor(ids[3]);
    const adminJobs = await value<Array<{ id: string; uncertainUploads: number }>>("select public.privacy_admin_deletions() value");
    check(adminJobs[0].id === request, "Admin scoped pending-job status");
    check(adminJobs[0].uncertainUploads === 1, "Admin status exposes barrier count, not upload identifiers");
    await db.exec("reset role");
    await db.query("update public.privacy_requests set created_at=now()-interval '100 days' where id=$1", [request]);
    await db.query("insert into public.privacy_requests(subject_id,kind,status,completed_at) values($1,'export','completed',now()-interval '31 days')", [ids[2]]);
    await db.exec("update public.reports set status='resolved',updated_at=now()-interval '91 days'");
    await db.exec("insert into public.reports(cohort,category,status,updated_at) values('evaluation','other','resolved',now()-interval '91 days')");
    await actor(ids[3]);
    const retention = await value<{ completedRequestsRemoved: number; resolvedCasesRemoved: number }>("select public.privacy_admin_retention() value");
    check(retention.completedRequestsRemoved === 1, "Retention removes expired completed receipt");
    check(retention.resolvedCasesRemoved === 1, "Retention removes old resolved case but preserves actively restricted case");
    check((await value<Array<{ id: string }>>("select public.privacy_admin_deletions() value")).some(j => j.id === request), "Retention preserves old blocked/pending deletion work");
    await db.exec("reset role");
    await db.exec(`insert into public.assessment_feature_definitions values
      ('life.habits.smoking_preference',2,'{"id":"life.habits.smoking_preference","consentPurpose":"assessment:life.habits"}'),
      ('life.habits.exercise_routine',2,'{"id":"life.habits.exercise_routine"}');
      insert into public.assessment_question_definitions values
      ('life.habits.smoking_preference',1,'{"id":"life.habits.smoking_preference","featureIds":["life.habits.smoking_preference"]}'),
      ('life.habits.exercise_routine',1,'{"id":"life.habits.exercise_routine","featureIds":["life.habits.exercise_routine"]}');`);
    const restricted = "life.habits.smoking_preference", ordinary = "life.habits.exercise_routine";
    const privateSnapshot = { revision: 0, consentPurposes: ["assessment:life.habits"], responses: [
      { questionId: restricted, questionVersion: 1, privateAnswer: "remove-this-answer" },
      { questionId: ordinary, questionVersion: 1, ordinaryAnswer: "preserve-this-answer" },
    ], corrections: [{ featureId: restricted, note: "remove-this-note" }] };
    await db.query("insert into public.assessment_sessions(user_id,snapshot) values($1,$2::jsonb)", [ids[2], JSON.stringify(privateSnapshot)]);
    await db.query("insert into public.assessment_topic_consents(user_id,purpose) values($1,'assessment:life.habits')", [ids[2]]);
    await db.query(`insert into public.assessment_response_revisions(id,user_id,question_id,question_version,response)
      values($1,$2,$3,1,'{"answer":"remove-this-answer"}')`, [crypto.randomUUID(), ids[2], restricted]);
    await db.query("insert into public.feature_corrections(user_id,feature_id,correction) values($1,$2,'{\"note\":\"remove-this-note\"}')", [ids[2], restricted]);
    await db.query("insert into public.assessment_evidence(id,user_id,feature_id,evidence) values('topic-evidence',$1,$2,'{}')", [ids[2], restricted]);
    await db.query(`insert into public.feature_states(user_id,feature_id,state) values
      ($1,$2,'{"value":"remove-this-answer"}'),($1,$3,'{"value":"preserve-this-answer"}')`, [ids[2], restricted, ordinary]);
    await db.query("update public.accounts set status='suspended' where id=$1", [ids[2]]);
    await actor(ids[2]);
    check((await value<Array<{ active: boolean }>>("select public.privacy_own_topics() value")).some(topic => topic.active), "Suspended member can inspect own topic permission");
    await db.query("select public.privacy_withdraw_topic('assessment:life.habits')");
    await denied("select public.privacy_withdraw_topic('unknown-purpose')");
    await db.exec("reset role");
    const cleanedSnapshot = await value<Record<string, unknown>>("select snapshot value from public.assessment_sessions where user_id=$1", [ids[2]]);
    check(!JSON.stringify(cleanedSnapshot).includes("remove-this"), "Suspended withdrawal purges raw snapshot answers and notes");
    check(JSON.stringify(cleanedSnapshot).includes("preserve-this-answer"), "Unrelated ordinary response survives withdrawal");
    for (const table of ["assessment_response_revisions", "feature_corrections", "assessment_evidence", "feature_states"]) {
      check(await value<number>(`select count(*)::int value from public.${table} where user_id=$1 and ${table === "assessment_response_revisions" ? "question_id" : "feature_id"}=$2`, [ids[2], restricted]) === 0,
        `${table} contains no withdrawn restricted data`);
    }
    const withdrawnVersion = await value<number>("select profile_version value from public.accounts where id=$1", [ids[2]]);
    await actor(ids[2]);
    await db.query("select public.privacy_withdraw_topic('assessment:life.habits')");
    await db.exec("reset role");
    check(await value<number>("select profile_version value from public.accounts where id=$1", [ids[2]]) === withdrawnVersion, "Repeated withdrawal is idempotent");
    const originalGuard = await value<string>("select pg_get_functiondef('public.privacy_require_actor()'::regprocedure) value");
    // Test-only guard-to-lock interleaving: emulate deletion winning after the
    // first guard, without claiming that single-connection PGlite proves a race.
    await db.exec(`create or replace function public.privacy_require_actor()
      returns uuid language plpgsql volatile security definer set search_path='' as $$
      begin
        update public.accounts set status='deleted' where id=auth.uid();
        return auth.uid();
      end $$`);
    await actor(ids[2]);
    await denied("select public.research_set_consent(false,'2026-12-11')");
    await db.exec("reset role");
    check(await value<number>("select count(*)::int value from public.research_consent_history where user_id=$1", [ids[2]]) === 0,
      "A deletion winning between guard and lock cannot recreate consent history");
    await db.exec(originalGuard);
    console.log(`PASS ${checks} rights/consent/retention PostgreSQL assertions; no hosted Auth/Storage or browser verification.`);
  } finally { await db.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
