/** Disposable SQL verification of merged incremental payloads. No provider calls. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { allFeatureVersions, allQuestionVersions, getQuestion } from "./index";
import { activeCorrections, deriveEvidence } from "./engine";
import { incrementalEvidence, withdrawTopic } from "./incremental";
import { aggregateIncremental, aggregateProfile } from "@/src/modules/inference";
import type { AssessmentSnapshot, Correction, Evidence, FeatureState, Response } from "./types";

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
      alter table public.accounts enable row level security;
      grant select on public.accounts to authenticated;
      create policy accounts_own on public.accounts to authenticated using(id=(select auth.uid()));
    `);
    for (const name of ["20261211020000_assessment.sql", "20261211030000_inference.sql", "20261214035110_assessment_snapshot_read.sql"]) {
      await db.exec(await readFile(`supabase/migrations/${name}`, "utf8"));
    }
    const user = crypto.randomUUID(), outsider = crypto.randomUUID();
    await db.query("insert into public.accounts(id) values($1),($2)", [user, outsider]);
    let before: AssessmentSnapshot = { revision: 0, responses: [], corrections: [], consentPurposes: [] };
    let count = 0;
    const persist = async (after: AssessmentSnapshot, response: Response | null = null, correction: Correction | null = null, withdrawn: string[] = []) => {
      await db.exec("reset role");
      const previousEvidence = (await db.query<{ evidence: Evidence }>("select evidence from public.assessment_evidence where user_id=$1 order by id", [user])).rows.map(row => row.evidence);
      const previousStates = (await db.query<{ state: FeatureState }>("select state from public.feature_states where user_id=$1", [user])).rows.map(row => row.state);
      const version = (await db.query<{ profile_version: number }>("select profile_version from public.accounts where id=$1", [user])).rows[0].profile_version + 1;
      const now = new Date(Date.UTC(2026, 0, 1, 0, 0, ++count)).toISOString();
      const derived = incrementalEvidence(before, after, previousEvidence);
      const states = aggregateIncremental(derived.evidence, derived.corrections, previousStates, derived.affectedFeatureIds, version, now);
      const key = crypto.randomUUID();
      const args = [user, before.revision, key, JSON.stringify({ sha256: key }), JSON.stringify(derived.snapshot),
        response && JSON.stringify(response), correction && JSON.stringify(correction), JSON.stringify(derived.evidence), JSON.stringify(states),
        JSON.stringify(allFeatureVersions), JSON.stringify(allQuestionVersions), withdrawn];
      await db.exec("set role service_role");
      const sql = "select public.commit_assessment($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) as revision";
      const revision = (await db.query<{ revision: number }>(sql, args)).rows[0].revision;
      assert.equal((await db.query<{ revision: number }>(sql, args)).rows[0].revision, revision, "idempotent payload replay");
      await db.exec("reset role");
      before = (await db.query<{ snapshot: AssessmentSnapshot }>("select snapshot from public.assessment_sessions where user_id=$1", [user])).rows[0].snapshot;
      assert.equal(before.revision, revision);
      const stored = (await db.query<{ state: FeatureState }>("select state from public.feature_states where user_id=$1 order by feature_id", [user])).rows.map(row => row.state);
      const oracle = aggregateProfile(deriveEvidence(before), activeCorrections(before), version, now, previousStates).sort((a, b) => a.featureId.localeCompare(b.featureId));
      assert.deepEqual(stored, oracle, "SQL-persisted complete state equals full oracle, including timestamps/version");
      const storedEvidence = (await db.query<{ evidence: Evidence }>("select evidence from public.assessment_evidence where user_id=$1 order by id", [user])).rows.map(row => row.evidence);
      assert.deepEqual(storedEvidence, deriveEvidence(before).sort((a, b) => a.id.localeCompare(b.id)));
      assert.equal((await db.query<{ profile_version: number }>("select profile_version from public.accounts where id=$1", [user])).rows[0].profile_version, version);
    };
    const save = async (id: string, optionId = "o1", version = 1) => {
      const question = getQuestion(id, version)!;
      const response: Response = { id: crypto.randomUUID(), questionId: id, questionVersion: version, optionId,
        status: "answered", active: true, createdAt: new Date().toISOString(), presentedOrder: question.options.map(item => item.id) };
      await persist({ ...before, responses: [...before.responses.filter(item => item.questionId !== id), response] }, response);
    };
    await save("rel.intent.objective");
    const unrelatedTimestamp = (await db.query<{ state: FeatureState }>("select state from public.feature_states where user_id=$1 and feature_id='rel.intent.objective'", [user])).rows[0].state.updatedAt;
    await save("moment.friends-for-dinner");
    await save("moment.friends-for-dinner", "o2");
    await save("rel.marriage.marriage_intent");
    await save("rel.marriage.timeline");
    const typed: Response = { id: crypto.randomUUID(), questionId: "rel.marriage.timeline", questionVersion: 2,
      optionId: null, answer: { type: "timeline", value: { earliest: "2028-01-01", latest: "2030-01-01" } },
      status: "answered", active: true, createdAt: new Date().toISOString(), presentedOrder: getQuestion("rel.marriage.timeline", 2)!.options.map(item => item.id) };
    await persist({ ...before, responses: [...before.responses.filter(item => item.questionId !== typed.questionId), typed] }, typed);
    await save("rel.marriage.marriage_intent", "o3");
    await save("rel.marriage.marriage_intent");
    // Enclosing profile revisions can advance outside assessment (e.g. preview).
    await db.query("update public.accounts set profile_version=profile_version+1 where id=$1", [user]);
    await persist(before);
    assert.equal((await db.query<{ state: FeatureState }>("select state from public.feature_states where user_id=$1 and feature_id='rel.intent.objective'", [user])).rows[0].state.updatedAt, unrelatedTimestamp);
    const purpose = "assessment:world.belief", id = "world.belief.self_declared_belief";
    await persist({ ...before, consentPurposes: [purpose] });
    await save(id);
    const override: Correction = { featureId: id, attribute: "value", value: getQuestion(id, 1)!.options[1].effects[0].observation,
      action: "correct", visibility: "private", nonNegotiable: false, note: "fictional restricted note", createdAt: new Date().toISOString() };
    await persist({ ...before, corrections: [override] }, null, override);
    const purged = withdrawTopic(before, purpose);
    await persist(purged.snapshot, null, null, purged.withdrawn);
    for (const table of ["assessment_response_revisions", "assessment_evidence", "feature_corrections", "feature_states"]) {
      const column = table === "assessment_response_revisions" ? "question_id" : "feature_id";
      assert.equal((await db.query(`select 1 from public.${table} where user_id=$1 and ${column}=$2`, [user, id])).rows.length, 0);
    }
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [outsider]);
    await db.exec("set role authenticated");
    assert.equal((await db.query("select evidence from public.assessment_evidence")).rows.length, 0);
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
    await db.exec("set role authenticated");
    assert.ok((await db.query("select evidence from public.assessment_evidence")).rows.length > 0);
    await assert.rejects(() => db.query("delete from public.assessment_evidence where user_id=$1", [user]), /permission denied/);
    const readSnapshot = async () => (await db.query<{ result: {
      userId: string; snapshot: AssessmentSnapshot; states: FeatureState[]; evidence: Evidence[]; profileVersion: number;
    } | null }>("select public.read_own_assessment_snapshot() as result")).rows[0].result;
    const own = (await readSnapshot())!;
    assert.equal(own.userId, user);
    assert.deepEqual(own.snapshot, before);
    assert.equal(own.profileVersion, count + 1, "Includes the independent profile update, not just assessment revision");
    assert.deepEqual(own.evidence, deriveEvidence(before).sort((a, b) => a.id.localeCompare(b.id)));
    assert.ok(own.states.length > 0);
    await db.exec("reset role; set role anon");
    await assert.rejects(readSnapshot, /permission denied/);
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [outsider]);
    await db.exec("set role authenticated");
    const other = (await readSnapshot())!;
    assert.equal(other.userId, outsider);
    assert.deepEqual(other.snapshot.responses, []);
    assert.deepEqual(other.evidence, []);
    assert.deepEqual(other.states, []);
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [user]);
    for (const status of ["pending_email", "suspended", "deleted"]) {
      await db.query("update public.accounts set status=$1 where id=$2", [status, user]);
      await db.exec("set role authenticated");
      assert.equal(await readSnapshot(), null);
      await db.exec("reset role");
    }
    await db.query("update public.accounts set status='active',onboarding_complete=false where id=$1", [user]);
    await db.exec("set role authenticated");
    assert.equal(await readSnapshot(), null);
    await db.exec("reset role");
    await db.query("update public.accounts set onboarding_complete=true,dob=current_date where id=$1", [user]);
    await db.exec("set role authenticated");
    assert.equal(await readSnapshot(), null);
    await db.exec("reset role");
    await db.query("update public.accounts set dob='1998-01-01' where id=$1", [user]);
    await db.query(`insert into public.assessment_evidence(id,user_id,feature_id,evidence)
      select 'bulk-'||n,$1,'rel.intent.objective',jsonb_build_object('id','bulk-'||n)
      from generate_series(1,1100) n`, [user]);
    await db.exec("set role authenticated");
    assert.equal((await readSnapshot())!.evidence.length, own.evidence.length + 1100, "No 500/1000 row API truncation");
    console.log("PASS: single-statement own snapshot, complete state/evidence, >1000 rows, anonymous/outsider/status/onboarding/underage denials; no SECURITY DEFINER bypass.");
    console.log(`PASS: ${count} incremental merged commits through unchanged 0200/0300 SQL; persisted full-oracle equality; idempotency; global versions/retained timestamps; branch off/on; typed upgrade; restricted history purge; owner-only evidence/no direct writes.`);
  } finally { await db.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
