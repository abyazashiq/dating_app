/** Offline derivation/guard checks; never supplies credentials or contacts a DB. */
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { runSeed, supplyFixtureKeys } from "./seed";
import { applyFixtureCommand, buildFixtureCommands, fixtureUuid } from "./seed-assessment";
import { verifyResearchRelease } from "./seed-research";
import { deriveEvidence, featureDefinitions, questionById, isEligible } from "../src/modules/assessment";
import type { AssessmentSnapshot, FeatureState } from "../src/modules/assessment";
import type { SeedProfile } from "./seed";
import { aggregateProfile, assessmentReadiness } from "../src/modules/inference";
import { scoreProfiles, toMatchingFeatures } from "../src/modules/matching/scoring";
import { practicalFeasibility } from "../src/modules/matching/feasibility";

async function main(): Promise<void> {
  let minimumResponses = Infinity;
  let minimumDomains = Infinity;
  const fixtureStates = new Map<string, FeatureState[]>();
  const profiles: SeedProfile[] = [
    ...Array.from({ length: 25 }, (_, index): SeedProfile => ({
      key: index === 0 ? "member-a" : index === 1 ? "member-b" : `community-${index + 1}`,
      userId: fixtureUuid(`offline-fixture:${index}`), scenario: "paid", cityId: "bengaluru",
      gender: index % 2 ? "man" : "woman",
    })),
    ...supplyFixtureKeys.map((key, index): SeedProfile => ({
      key, userId: fixtureUuid(`offline-fixture:${key}`), scenario: "paid", cityId: "bengaluru",
      gender: index % 2 ? "man" : "woman",
    })),
    { key: "no-supply", userId: fixtureUuid("offline-no-supply"), scenario: "no-supply", cityId: "kolkata", gender: "nonbinary" },
  ];
  for (const profile of profiles) {
    const commands = buildFixtureCommands(profile);
    assert.deepEqual(commands, buildFixtureCommands(profile), "Plans must be deterministic");
    let snapshot: AssessmentSnapshot = { revision: 0, responses: [], corrections: [], consentPurposes: [] };
    for (const [index, command] of commands.entries()) {
      if (command.type === "answer") assert.ok(isEligible(questionById.get(command.questionId)!, snapshot));
      snapshot = applyFixtureCommand(snapshot, command, `check:${profile.key}:${index}`, "2026-12-11T00:00:00.000Z").snapshot;
      snapshot.revision++;
    }
    const evidence = deriveEvidence(snapshot);
    const states = aggregateProfile(evidence, snapshot.corrections, 1 + snapshot.revision, "2026-12-11T00:00:00.000Z");
    const readiness = assessmentReadiness(states, snapshot.consentPurposes, snapshot);
    fixtureStates.set(profile.key, states);
    assert.equal(readiness.ready, true);
    assert.equal(readiness.missingEssentials.length, 0);
    assert.ok(snapshot.responses.length >= 120, "Meaningful broad coverage, not readiness-only filler");
    assert.equal(snapshot.consentPurposes.length, 0);
    assert.ok(snapshot.responses.every(response => questionById.get(response.questionId)!.featureIds.every(id =>
      !featureDefinitions.find(feature => feature.id === id)!.consentPurpose)));
    assert.ok(evidence.every(item => item.source === "direct" && item.attribute === "value"));
    assert.ok(states.filter(state => featureDefinitions.find(feature => feature.id === state.featureId)!.essential)
      .every(state => state.confirmed && state.nonNegotiable && state.acceptablePartner?.type === "set"));
    minimumResponses = Math.min(minimumResponses, snapshot.responses.length);
    minimumDomains = Math.min(minimumDomains, readiness.coveredDomains);
  }
  const aFeatures = toMatchingFeatures(fixtureStates.get("member-a")!, featureDefinitions);
  const bFeatures = toMatchingFeatures(fixtureStates.get("member-b")!, featureDefinitions);
  const pairPractical = practicalFeasibility(aFeatures, bFeatures, "bengaluru", "bengaluru");
  const pair = scoreProfiles(aFeatures, bFeatures, pairPractical.score);
  assert.ok(pair.eligible && pairPractical.eligible && pair.directionalA >= .55 && pair.directionalB >= .55 && pair.mutual >= .65 && pair.coverage >= .5, "A/B must qualify through real content scoring");
  for (const profile of profiles.filter(p => p.key.startsWith("community-"))) {
    const other = toMatchingFeatures(fixtureStates.get(profile.key)!, featureDefinitions);
    const practical = practicalFeasibility(aFeatures, other, "bengaluru", "bengaluru");
    assert.ok(scoreProfiles(aFeatures, other, practical.score).rank <= pair.rank, "Evaluator pair must stand out through declared preferences, never fabricated ranks");
  }
  for (const ownKey of ["member-a", "member-b"]) {
    const own = toMatchingFeatures(fixtureStates.get(ownKey)!, featureDefinitions);
    const candidates = profiles.filter(profile => profile.scenario === "paid" && profile.key !== ownKey)
      .filter(profile => {
        const other = toMatchingFeatures(fixtureStates.get(profile.key)!, featureDefinitions);
        const practical = practicalFeasibility(own, other, "bengaluru", profile.cityId);
        const fit = scoreProfiles(own, other, practical.score);
        return practical.eligible && fit.eligible && fit.directionalA >= .55 && fit.directionalB >= .55 &&
          fit.mutual >= .65 && fit.coverage >= .5;
      });
    assert.ok(candidates.length >= 5, "Each evaluator needs actual-content threshold-eligible supply, not just one compatible partner");
  }
  assert.deepEqual(buildFixtureCommands({ ...profiles[0], scenario: "free" }), []);
  assert.deepEqual(buildFixtureCommands({ ...profiles[0], scenario: "moderator" }), []);
  const release = {
    cohort: "synthetic-research-demo", synthetic: true, minimumGroup: 30, minimumComplement: 30,
    releasedAt: "2026-12-11T00:00:00Z",
    cells: [{ label: "open", count: 80, suppressed: false }, { label: "not_sure_or_not_open", count: 40, suppressed: false }],
  };
  assert.equal(verifyResearchRelease(release).total, 120);
  assert.equal(verifyResearchRelease({ ...release, cells: release.cells.map(cell => ({ ...cell, count: null, suppressed: true })) }).total, null);
  assert.throws(() => verifyResearchRelease({ ...release, cells: [{ ...release.cells[0], count: 29 }, release.cells[1]] }));
  assert.throws(() => verifyResearchRelease({ ...release, cells: [{ ...release.cells[0], count: null, suppressed: true }, release.cells[1]] }));
  const previousMode = process.env.APP_MODE;
  try {
    process.env.APP_MODE = "live";
    await assert.rejects(runSeed(), /APP_MODE must equal evaluation/);
  } finally {
    if (previousMode === undefined) delete process.env.APP_MODE;
    else process.env.APP_MODE = previousMode;
  }
  const setup = {
    APP_MODE: "evaluation", PAYMENT_MODE: "demo", ALLOW_REAL_PAYMENTS: "false",
    ALLOW_LIVE_SIGNUPS: "false", SEED_CONFIRM: "fictional-evaluation-only",
    NEXT_PUBLIC_SUPABASE_URL: "https://offline-check.example.invalid",
    SUPABASE_SECRET_KEY: "eyJ.offline-legacy-placeholder.not-a-key",
  };
  const previous = Object.fromEntries(Object.keys(setup).map(name => [name, process.env[name]]));
  try {
    Object.assign(process.env, setup);
    await assert.rejects(runSeed(), /SUPABASE_SECRET_KEY must be a modern Supabase secret key/);
    delete process.env.SUPABASE_SECRET_KEY;
    await assert.rejects(runSeed(), /Missing environment variable: SUPABASE_SECRET_KEY/);
  } finally {
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
  // Exercise the installed SDK using a synthetic key and intercepted requests;
  // no actual credentials, network, Auth accounts or seed journal are involved.
  let requests = 0;
  const mockKey = "sb_secret_offline-placeholder-not-a-real-key";
  const client = createClient("https://offline-check.example.invalid", mockKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: async (input, init) => {
      assert.equal(new Headers(init?.headers).get("apikey"), mockKey);
      requests++;
      return Response.json(String(input).includes("/auth/v1/") ? { users: [] } : []);
    } },
  });
  assert.equal((await client.from("accounts").select("id")).error, null);
  assert.equal((await client.auth.admin.listUsers()).error, null);
  assert.equal(requests, 2);
  console.log("PASS: modern secret-key SDK database/Auth admin requests; legacy/missing seed keys refused offline.");
  console.log(`Offline seed checks: ${profiles.length} plans; minimum ${minimumResponses} real responses / ${minimumDomains} covered domains; direct essentials, actual readiness and natural A/B fit/top-rank pass. Free/mod untouched. Live mode refused. Research contract/complement checks pass on authored inputs, not a remote release.`);
}

void main().catch(error => { console.error(error instanceof Error ? error.message : "Offline seed check failed."); process.exitCode = 1; });
