/** Disposable PostgreSQL engine tests. No network, credentials or persistent DB. */
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { activeResponses, allFeatureVersions, allQuestionVersions, deriveEvidence, featureDefinitions, legacyQuestionById, questionById } from "./index";
import { aggregateProfile } from "@/src/modules/inference";
import type { AssessmentSnapshot, Correction, Response } from "./types";

async function main() {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth;
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid;
      $$;
      grant usage on schema public,auth to anon,authenticated,service_role;
      grant execute on function auth.uid() to authenticated;
      create table public.accounts(id uuid primary key, status text default 'active',
        mode text default 'evaluation', cohort text default 'evaluation',
        profile_version integer default 0, dob date default '1998-01-01', onboarding_complete boolean default true);
    `);
    for (const file of ["20261211020000_assessment.sql", "20261211030000_inference.sql"]) {
      await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
    }
    const user = crypto.randomUUID(), other = crypto.randomUUID();
    await db.query("insert into public.accounts(id) values($1),($2)", [user, other]);
    const snapshot: AssessmentSnapshot = { revision: 0, responses: [], corrections: [], consentPurposes: [] };
    const now = new Date().toISOString();
    const commit = async (response: Response | null = null, correction: Correction | null = null, withdrawn: string[] = [],
      expected = snapshot.revision, key = crypto.randomUUID(), hash = key) => {
      const evidence = deriveEvidence(snapshot);
      const states = aggregateProfile(evidence, snapshot.corrections, expected + 1, now);
      const parameters = [user, expected, key, JSON.stringify({ sha256: hash }), JSON.stringify(snapshot),
        response && JSON.stringify(response), correction && JSON.stringify(correction), JSON.stringify(evidence),
        JSON.stringify(states), JSON.stringify(allFeatureVersions), JSON.stringify(allQuestionVersions), withdrawn];
      return (await db.query<{ revision: number }>("select public.commit_assessment($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) as revision", parameters)).rows[0].revision;
    };
    const save = async (questionId: string, optionId: string) => {
      const question = legacyQuestionById.get(questionId)!;
      const response: Response = { id: crypto.randomUUID(), questionId, questionVersion: question.version, optionId,
        active: true, status: "answered", createdAt: now, presentedOrder: question.options.map(option => option.id) };
      snapshot.responses = activeResponses({ ...snapshot, responses: [...snapshot.responses.filter(item => item.questionId !== questionId), response] });
      snapshot.revision = await commit(response);
    };
    await db.exec("set role service_role");
    const key = crypto.randomUUID();
    assert.equal(await commit(null, null, [], 0, key), 1);
    assert.equal(await commit(null, null, [], 0, key), 1);
    await assert.rejects(() => commit(null, null, [], 0, key, "different"), /IDEMPOTENCY_CONFLICT/);
    await assert.rejects(() => commit(null, null, [], 0), /STALE_REVISION/);
    snapshot.revision = 1;
    await save("rel.marriage.marriage_intent", "o1");
    await save("rel.marriage.timeline", "o1");
    await db.exec("reset role");
    const legacyTimeline = (await db.query<{ state: { value: unknown } }>("select state from public.feature_states where user_id=$1 and feature_id='rel.marriage.timeline'", [user])).rows[0].state;
    assert.equal(legacyTimeline.value, "Within two years");
    const typedTimeline: Response = { id: crypto.randomUUID(), questionId: "rel.marriage.timeline", questionVersion: 2,
      optionId: null, answer: { type: "timeline", value: { earliest: "2028-01-01", latest: "2030-01-01" } },
      status: "answered", active: true, createdAt: now, presentedOrder: questionById.get("rel.marriage.timeline")!.options.map(option => option.id) };
    snapshot.responses = [...snapshot.responses.filter(response => response.questionId !== typedTimeline.questionId), typedTimeline];
    await db.exec("set role service_role");
    snapshot.revision = await commit(typedTimeline);
    await db.exec("reset role");
    assert.deepEqual((await db.query<{ state: { value: unknown } }>("select state from public.feature_states where user_id=$1 and feature_id='rel.marriage.timeline'", [user])).rows[0].state.value,
      { earliest: "2028-01-01", latest: "2030-01-01" });
    const versions = await db.query<{ question_version: number }>("select question_version from public.assessment_response_revisions where user_id=$1 and question_id='rel.marriage.timeline' order by question_version", [user]);
    assert.deepEqual(versions.rows.map(row => row.question_version), [1, 2]);
    await db.exec("set role service_role");
    await save("moment.friends-for-dinner", "o1");
    await save("rel.marriage.marriage_intent", "o3");
    await db.exec("reset role");
    const states = async () => (await db.query<{ feature_id: string; state: { value: unknown } }>("select * from public.feature_states where user_id=$1", [user])).rows;
    assert.ok(!(await states()).some(row => row.feature_id === "rel.marriage.timeline"));
    assert.ok((await states()).some(row => row.feature_id === "social.energy.group_size"));
    // Owner RLS plus privilege checks: no direct writes or forged actor commit.
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [other]);
    await db.exec("set role authenticated");
    assert.equal((await db.query("select * from public.feature_states")).rows.length, 0);
    await assert.rejects(() => commit(), /permission denied/);
    await assert.rejects(() => db.query("update public.feature_states set state='{}' where user_id=$1", [user]), /permission denied/);
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
    await db.exec("set role authenticated");
    assert.ok((await db.query("select * from public.feature_states")).rows.length > 0);
    await db.exec("set role service_role");
    const featureId = "world.belief.self_declared_belief";
    snapshot.consentPurposes = ["assessment:world.belief"];
    snapshot.revision = await commit();
    await save(featureId, "o1");
    const correction: Correction = { featureId, attribute: "value", action: "correct",
      value: featureDefinitions.find(item => item.id === featureId)!.options[1],
      visibility: "private", nonNegotiable: false, note: "private note", createdAt: now };
    snapshot.corrections = [correction];
    snapshot.revision = await commit(null, correction);
    snapshot.consentPurposes = []; snapshot.corrections = [];
    snapshot.responses = snapshot.responses.filter(response => response.questionId !== featureId);
    snapshot.revision = await commit(null, null, [featureId]);
    await db.exec("reset role");
    for (const table of ["assessment_response_revisions", "assessment_evidence", "feature_corrections", "feature_states"]) {
      const column = table === "assessment_response_revisions" ? "question_id" : "feature_id";
      assert.equal((await db.query(`select * from public.${table} where user_id=$1 and ${column}=$2`, [user, featureId])).rows.length, 0);
    }
    const consent = (await db.query<{ withdrawn_at: string | null }>("select * from public.assessment_topic_consents where user_id=$1", [user])).rows[0];
    assert.ok(consent.withdrawn_at);
    assert.equal((await db.query<{ profile_version: number }>("select profile_version from public.accounts where id=$1", [user])).rows[0].profile_version, snapshot.revision);
    console.log("PASS: actual 0200/0300 migrations; immutable v1 and typed v2 response history; typed interval persistence; service-only RPC; idempotency/hash conflict; stale revision; branch invalidation; multi-evidence; owner RLS; direct-write/forged-actor denial; restricted history withdrawal; profile version.");
  } finally { await db.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
