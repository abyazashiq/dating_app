/** Disposable complete-migration policy check. No provider calls or private data. */
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { activeResponses, allFeatureVersions, allQuestionVersions, deriveEvidence, initialAssessment, nextInitialQuestion, questions, type AssessmentSnapshot, type Question, type Response } from "../src/modules/assessment";
import { aggregateProfile } from "../src/modules/inference";
import { fixtureAnswer } from "./initial-assessment-fixture";

async function main() {
  const db = new PGlite({ extensions: { pgcrypto } });
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema extensions; create schema storage;
      create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb default '{}');
      create table auth.sessions(id uuid primary key,user_id uuid);
      create table auth.refresh_tokens(id bigint primary key,user_id text);
      create table storage.objects(bucket_id text,name text,owner_id text);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create function auth.role() returns text language sql stable as $$ select 'authenticated'::text $$;
      grant usage on schema public,auth,extensions to anon,authenticated,service_role;
      grant execute on function auth.uid(),auth.role() to anon,authenticated,service_role;
    `);
    const files = (await readdir("supabase/migrations")).filter(file => file.endsWith(".sql")).sort();
    for (const file of files) await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
    const user = crypto.randomUUID(), other = crypto.randomUUID();
    for (const id of [user, other]) {
      await db.query("insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,'synthetic@example.invalid',now(),$2)", [id, {
        dob: "1995-06-15", adult_attestation: true, terms_version: "2026-12-11", privacy_version: "2026-12-11",
      }]);
      await db.query("update public.accounts set onboarding_complete=true,profile_version=1 where id=$1", [id]);
    }
    let snapshot: AssessmentSnapshot = { revision: 0, responses: [], corrections: [], consentPurposes: [] };
    const commitSql = "select public.commit_assessment($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) as revision";
    let lastArgs: unknown[] = [];
    function args(question: Question, status: "answered" | "skipped" = "answered") {
      const response: Response = { id: crypto.randomUUID(), questionId: question.id, questionVersion: question.version,
        ...(status === "answered" ? fixtureAnswer(question) : { optionId: null }), status, active: true,
        createdAt: "2026-12-14T00:00:00Z", presentedOrder: question.options.map(option => option.id) } as Response;
      const after = { ...snapshot, responses: activeResponses({ ...snapshot, responses: [...snapshot.responses.filter(item => item.questionId !== question.id), response] }) };
      const evidence = deriveEvidence(after);
      const states = aggregateProfile(evidence, after.corrections, snapshot.revision + 2, "2026-12-14T00:00:00Z");
      const key = crypto.randomUUID();
      return [user, snapshot.revision, key, { sha256: key }, after, response, null, evidence, states, allFeatureVersions, allQuestionVersions, []];
    }
    async function commit(question: Question, status: "answered" | "skipped" = "answered") {
      lastArgs = args(question, status);
      await db.exec("set role service_role");
      const revision = (await db.query<{ revision: number }>(commitSql, lastArgs)).rows[0].revision;
      await db.exec("reset role");
      snapshot = (await db.query<{ snapshot: AssessmentSnapshot }>("select snapshot from public.assessment_sessions where user_id=$1", [user])).rows[0].snapshot;
      assert.equal(snapshot.revision, revision);
      const counts = (await db.query<{ domain: string; answered: number }>("select * from public.internal_initial_area_counts($1)", [user])).rows;
      for (const area of initialAssessment(snapshot).areas) assert.equal(counts.find(row => row.domain === area.id)!.answered, area.answered);
    }
    for (let index = 0; index < 5; index++) await commit(nextInitialQuestion(snapshot)!);
    assert.equal(initialAssessment(snapshot).areas[0].answered, 5);
    await db.exec("set role service_role");
    assert.equal((await db.query<{ revision: number }>(commitSql, lastArgs)).rows[0].revision, snapshot.revision, "Fifth-answer replay remains idempotent");
    const sixth = questions.find(question => question.featureIds[0].startsWith("rel.") && !snapshot.responses.some(item => item.questionId === question.id) && !question.prerequisites.length)!;
    await assert.rejects(() => db.query(commitSql, args(sixth)), /REFINEMENT_REQUIRES_MEMBERSHIP/);
    await db.exec("reset role");
    while (!initialAssessment(snapshot).complete) await commit(nextInitialQuestion(snapshot)!);
    assert.equal(snapshot.responses.length, 40);
    await db.query("insert into public.matching_readiness(user_id,profile_version,ready) select id,profile_version,true from public.accounts where id=$1", [user]);
    assert.equal((await db.query<{ ready: boolean }>("select public.internal_ready($1) ready", [user])).rows[0].ready, true);
    await db.exec("set role service_role");
    await assert.rejects(() => db.query(commitSql, args(sixth)), /REFINEMENT_REQUIRES_MEMBERSHIP/);
    await db.exec("reset role");
    const membership = (await db.query<{ id: string }>("insert into public.memberships(user_id,plan_id,credits_granted) values($1,'groundwork-v1',5) returning id", [user])).rows[0].id;
    await commit(sixth);
    assert.equal(initialAssessment(snapshot).answered, 40, "Extra answers never inflate the 40-answer bar");
    await db.query("update public.memberships set status='revoked' where id=$1", [membership]);
    const nextExtra = questions.find(question => question.featureIds[0].startsWith("rel.") && !snapshot.responses.some(item => item.questionId === question.id) && !question.prerequisites.length)!;
    await db.exec("set role service_role");
    await assert.rejects(() => db.query(commitSql, args(nextExtra)), /REFINEMENT_REQUIRES_MEMBERSHIP/);
    await db.exec("reset role");
    await commit(questions.find(question => question.skipAllowed && snapshot.responses.some(response => response.questionId === question.id))!, "skipped");
    assert.equal(initialAssessment(snapshot).answered, 40, "The existing sixth answer can fill the same area's quota after an edit");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
    await db.exec("set role authenticated");
    const own = (await db.query<{ result: { userId: string; refinementUnlocked: boolean } }>("select public.read_own_assessment_snapshot() result")).rows[0].result;
    assert.equal(own.userId, user); assert.equal(own.refinementUnlocked, false);
    await assert.rejects(() => db.query(commitSql, lastArgs), /permission denied/);
    await db.exec("reset role; set role anon");
    await assert.rejects(() => db.query("select public.read_own_assessment_snapshot()"), /permission denied/);
    await db.exec("reset role");
    assert.equal((await db.query<{ version: string }>("select public.matching_model_version() version")).rows[0].version, "mutual-v8");
    console.log(`PASS: ${files.length} migrations; 40 real SQL commits with TS/SQL area-count parity, fifth-answer replay, free sixth-answer denial, paid refinement, revocation, free edits, capped progress, owner-only access and v8 authority.`);
  } finally { await db.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
