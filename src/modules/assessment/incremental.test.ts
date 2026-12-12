/** Fictional, actual-content equivalence tests. No network or private inputs. */
import assert from "node:assert/strict";
import { activeCorrections, activeResponses, deriveEvidence, deriveResponseEvidence, isEligible } from "./engine";
import { allQuestionVersions, featureDefinitions, getQuestion, questionById } from "./content";
import { incrementalEvidence, withdrawTopic } from "./incremental";
import { aggregateFeature, aggregateIncremental, aggregateProfile } from "@/src/modules/inference";
import { validateAnswer } from "./values";
import type { AssessmentSnapshot, Correction, Evidence, FeatureState, Response, TypedAnswer } from "./types";

const empty = (): AssessmentSnapshot => ({ revision: 0, responses: [], corrections: [], consentPurposes: [] });
const time = (revision: number) => new Date(Date.UTC(2026, 0, 1, 0, 0, revision)).toISOString();
let serial = 0;
function response(id: string, version = 1, optionId: string | null = "o1", answer?: TypedAnswer): Response {
  const question = getQuestion(id, version)!;
  assert.ok(question, `${id}@${version}`);
  const common = { id: `fixture-${++serial}`, questionId: id, questionVersion: version, active: true,
    status: "answered" as const, createdAt: time(serial), presentedOrder: question.options.map(item => item.id) };
  if (answer) validateAnswer(question, null, answer);
  return answer ? { ...common, optionId: null, answer } : { ...common, optionId };
}
function replace(snapshot: AssessmentSnapshot, item: Response): AssessmentSnapshot {
  return { ...snapshot, responses: [...snapshot.responses.filter(old => old.questionId !== item.questionId), item] };
}
function correction(featureId: string, value: unknown, extra: Partial<Correction> = {}): Correction {
  return { featureId, attribute: "value", value, action: "correct", visibility: "private", nonNegotiable: false,
    note: "", createdAt: time(++serial), ...extra };
}
const jsonb = <T,>(value: T): T => JSON.parse(JSON.stringify(value, (_key, item) =>
  item && typeof item === "object" && !Array.isArray(item) ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b))) : item));

let before = empty(), evidence: Evidence[] = [], states: FeatureState[] = [];
let transitions = 0;
function step(after: AssessmentSnapshot) {
  const calls: string[] = [], derivedResponses: string[] = [];
  // Persist/reload with jsonb object ordering and arbitrary evidence row ordering.
  const priorStates = jsonb(states);
  const result = incrementalEvidence(jsonb(before), jsonb(after), jsonb([...evidence].reverse()), item => {
    derivedResponses.push(item.questionId); return deriveResponseEvidence(item);
  });
  const version = ++transitions;
  const nextStates = aggregateIncremental(result.evidence, result.corrections, priorStates, result.affectedFeatureIds, version, time(version),
    (...args) => { calls.push(args[0].id); return aggregateFeature(...args); });
  const oracleEvidence = deriveEvidence(after);
  assert.deepEqual(result.evidence, oracleEvidence, `evidence transition ${version}`);
  const oracle = aggregateProfile(oracleEvidence, activeCorrections(after), version, time(version), priorStates);
  assert.deepEqual(nextStates, oracle, `all state fields transition ${version}`);
  assert.ok(calls.every(id => result.affectedFeatureIds.has(id)), "no unaffected aggregation");
  assert.ok(derivedResponses.every(id => result.changedQuestionIds.has(id)), "no unchanged response derivation");
  for (const old of priorStates.filter(item => !result.affectedFeatureIds.has(item.featureId))) {
    const current = nextStates.find(item => item.featureId === old.featureId);
    assert.deepEqual(current, { ...old, version }, "reuse all content and timestamp; advance enclosing version");
  }
  before = { ...result.snapshot, revision: version }; evidence = result.evidence; states = nextStates;
  return { ...result, calls, derivedResponses };
}

// Multi-feature moment and a genuinely unrelated value.
step(replace(before, response("rel.intent.objective")));
step(replace(before, response("moment.friends-for-dinner")));
const moment = questionById.get("moment.friends-for-dinner")!;
const edited = step(replace(before, response(moment.id, moment.version, moment.options[1].id)));
assert.deepEqual(new Set(edited.calls), new Set([...moment.options[0].effects, ...moment.options[1].effects].map(item => item.featureId)));
assert.deepEqual(edited.derivedResponses, [moment.id]);
assert.ok(!edited.calls.includes("rel.intent.objective"));

// Skip, explicit reopen and resubmit; none is interpreted as a trait.
step(replace(before, { ...response(moment.id), status: "skipped", optionId: null }));
const reopen = step({ ...before, responses: before.responses.filter(item => item.questionId !== moment.id) });
assert.deepEqual(reopen.calls, []);
assert.deepEqual(reopen.derivedResponses, []);
step(replace(before, response(moment.id)));

// A correction-only branch node, and v1 → v2 timeline with branch off/on.
step(replace(before, response("rel.marriage.marriage_intent")));
step({ ...before, corrections: [correction("rel.marriage.ceremony_scale", getQuestion("rel.marriage.ceremony_scale", 1)!.options[0].effects[0].observation)] });
step(replace(before, response("rel.marriage.timeline")));
step(replace(before, response("rel.marriage.timeline", 2, null,
  { type: "timeline", value: { earliest: "2028-01-01", latest: "2030-01-01" } })));
step(replace(before, response("rel.marriage.marriage_intent", 1, "o3")));
assert.ok(!states.some(item => item.featureId === "rel.marriage.timeline" || item.featureId === "rel.marriage.ceremony_scale"));
const branch = step(replace(before, response("rel.marriage.marriage_intent")));
assert.ok(branch.derivedResponses.includes("rel.marriage.timeline"));
assert.ok(states.some(item => item.featureId === "rel.marriage.ceremony_scale" && item.confirmed));

// Actual conflicting contexts; correction/confirmation/removal take precedence.
step(replace(before, response("social.energy.group_size", 1, "o4")));
const conflictId = moment.options[0].effects[0].featureId;
assert.equal(states.find(item => item.featureId === conflictId)?.conflict, true);
for (const action of ["correct", "confirm", "remove"] as const) {
  const overrides = [...before.corrections.filter(item => item.featureId !== conflictId),
    correction(conflictId, action === "remove" ? null : featureDefinitions.find(item => item.id === conflictId)!.options[0], { action })];
  const result = step({ ...before, corrections: overrides });
  assert.deepEqual(result.calls, [conflictId]);
  assert.deepEqual(result.derivedResponses, []);
}
step({ ...before, corrections: before.corrections.filter(item => item.featureId !== conflictId) });
for (const [attribute, value] of [["importance", 0.8], ["flexibility", 0.25], ["certainty", 0.5],
  ["acceptablePartner", { type: "set", values: [featureDefinitions.find(item => item.id === conflictId)!.options[0]] }]] as const) {
  const override = correction(conflictId, value, { attribute });
  const changed = step({ ...before, corrections: [...before.corrections.filter(item => !(item.featureId === conflictId && item.attribute === attribute)), override] });
  assert.deepEqual(changed.calls, [conflictId]);
  assert.deepEqual(changed.derivedResponses, []);
}
step({ ...before, corrections: [...before.corrections, correction(conflictId,
  featureDefinitions.find(item => item.id === conflictId)!.options[0], { visibility: "shareable", nonNegotiable: true })] });
assert.equal(states.find(item => item.featureId === conflictId)?.nonNegotiable, true);
step({ ...before, corrections: before.corrections.map(item => item.featureId === conflictId && item.attribute === "acceptablePartner"
  ? { ...item, action: "remove", value: null, createdAt: time(++serial) } : item) });
assert.equal(states.find(item => item.featureId === conflictId)?.nonNegotiable, false);

// Every real typed format, with historical categorical observations retained.
const typed: Record<string, TypedAnswer> = {
  "career.balance.weekly_hours_band": { type: "range", value: { min: 30, max: 40 } },
  "rel.intent.commitment_desire": { type: "spectrum", value: 0.75 },
  "life.leisure.interest_set": { type: "set", optionIds: ["o1", "o2"] },
  "moment.leisure-priorities": { type: "ranking", optionIds: ["o2", "o1", "o3", "o4"] },
  "geo.distance.reunion_plan": { type: "conditional", value: { ruleId: "regular_review", args: { everyMonths: 3 } } },
};
step(replace(before, response("geo.distance.distance_acceptance")));
for (const [id, answer] of Object.entries(typed)) {
  const question = questionById.get(id);
  assert.ok(question && question.format === answer.type, `${id} has ${answer.type} format`);
  if (getQuestion(id, 1)) step(replace(before, response(id)));
  step(replace(before, response(id, question.version, null, answer)));
}

// All consent purposes: values, notes and corrections disappear from active state
// AND the retained snapshot; regrant must never resurrect purged raw answers.
for (const purpose of new Set(featureDefinitions.flatMap(item => item.consentPurpose ? [item.consentPurpose] : []))) {
  step({ ...before, consentPurposes: [...before.consentPurposes, purpose] });
  const question = allQuestionVersions.find(item => item.prerequisites.some(rule => rule.type === "consent_active" && rule.purpose === purpose) &&
    !item.prerequisites.some(rule => rule.type === "answer_is"))!;
  step(replace(before, response(question.id, question.version)));
  step({ ...before, corrections: [...before.corrections, correction(question.featureIds[0], question.options[0].effects[0].observation, { note: "fictional restricted note" })] });
  const purged = withdrawTopic(before, purpose);
  step(purged.snapshot);
  assert.ok(purged.withdrawn.includes(question.id));
  assert.ok(!before.responses.some(item => item.questionId === question.id));
  assert.ok(!JSON.stringify(before.corrections).includes("fictional restricted note"));
  assert.ok(!states.some(item => featureDefinitions.find(feature => feature.id === item.featureId)?.consentPurpose === purpose));
  const regrant = step({ ...before, consentPurposes: [...before.consentPurposes, purpose] });
  assert.deepEqual(regrant.derivedResponses, []);
}
// A completely unchanged save stamps only profile version, never updatedAt.
const unchanged = step({ ...before });
assert.deepEqual(unchanged.calls, []);
assert.deepEqual(unchanged.derivedResponses, []);
assert.deepEqual(activeResponses(before), before.responses);

// Every authored legacy option, followed by every authored conditional parent's
// eligible→ineligible→eligible transition (including correction-only branches).
for (const question of allQuestionVersions.filter(item => item.version === 1 && !item.input)) {
  if (!isEligible(question, before)) continue;
  for (const option of question.options) step(replace(before, response(question.id, question.version, option.id)));
}
for (const child of allQuestionVersions.filter(item => item.version === 1)) {
  for (const rule of child.prerequisites) {
    if (rule.type !== "answer_is") continue;
    const parent = getQuestion(rule.questionId, 1)!;
    const rejected = parent.options.find(item => !rule.optionIds.includes(item.id));
    if (!rejected) continue;
    step(replace(before, response(parent.id, parent.version, rule.optionIds[0])));
    step(replace(before, response(child.id, child.version)));
    step({ ...before, corrections: [...before.corrections.filter(item => item.featureId !== child.featureIds[0]),
      correction(child.featureIds[0], child.options[0].effects[0].observation)] });
    step(replace(before, response(parent.id, parent.version, rejected.id)));
    assert.ok(!states.some(item => item.featureId === child.featureIds[0]), `inactive ${child.id}`);
    step(replace(before, response(parent.id, parent.version, rule.optionIds[0])));
    assert.ok(states.some(item => item.featureId === child.featureIds[0]), `restored ${child.id}`);
  }
}
const scale = step(replace(before, response(moment.id)));
assert.ok(states.length > 200);
assert.ok(scale.calls.length <= 3);
assert.equal(scale.derivedResponses.length, 1);
console.log(`PASS: ${transitions} actual-content incremental/full-oracle transitions; affected-only aggregation/response spies (${scale.calls.length}/${states.length} feature keys for one multi-feature edit); jsonb reload; metadata; branches; mixed versions; conflicts/corrections; all-purpose purge/regrant.`);
