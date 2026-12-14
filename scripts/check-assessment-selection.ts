/** Optional historical parity/CPU probe. Requires the named local Git revision. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import ts from "typescript";
import { chapters, nextQuestion, questions, type AssessmentSnapshot } from "../src/modules/assessment";

const source = execFileSync("git", ["show", "fe0ad24:src/modules/assessment/engine.ts"], { encoding: "utf8" });
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const historical = { exports: {} as { nextQuestion: typeof nextQuestion } };
// Execute only a pinned, locally committed module; not a downloaded benchmark.
new Function("require", "module", "exports", compiled)(
  createRequire(`${process.cwd()}/src/modules/assessment/engine.ts`), historical, historical.exports,
);
const snapshots: AssessmentSnapshot[] = [0, 20, 80, 160].map(count => ({
  revision: count, corrections: [], consentPurposes: [],
  responses: questions.slice(0, count).map((question, index) => ({
    id: String(index), questionId: question.id, questionVersion: question.version,
    optionId: question.options[0]?.id ?? null, status: index % 5 === 0 ? "skipped" : "answered", active: true,
    createdAt: "2026-12-14T00:00:00Z", presentedOrder: question.options.map(option => option.id),
  })),
}));
for (const snapshot of snapshots) for (const chapter of [undefined, ...chapters.map(item => item.id)]) {
  assert.deepEqual(nextQuestion(snapshot, chapter), historical.exports.nextQuestion(snapshot, chapter));
}
function measure(select: typeof nextQuestion) {
  const start = performance.now();
  for (let index = 0; index < 100; index++) for (const snapshot of snapshots) select(snapshot);
  return Math.round(performance.now() - start);
}
measure(nextQuestion);
const baselineMs = measure(historical.exports.nextQuestion), currentMs = measure(nextQuestion);
console.log(JSON.stringify({ parityCases: 36, selectionCalls: 400, baselineMs, currentMs,
  scope: "Local synthetic selector CPU only, not hosted save latency. No timing assertion." }));
