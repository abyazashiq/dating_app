/** Small offline guard check; never supplies credentials or calls a database. */
import assert from "node:assert/strict";
import { runSeed, seedAssessmentFixtures, seedResearchFixtures } from "./seed";
import type { SeedContext } from "./seed";

async function main(): Promise<void> {
  const context = new Proxy({} as SeedContext, {
    get() { throw new Error("Default integration must not access data or a database"); },
  });
  assert.equal((await seedAssessmentFixtures(context)).complete, false);
  assert.equal((await seedResearchFixtures(context)).complete, false);
  const previousMode = process.env.APP_MODE;
  try {
    process.env.APP_MODE = "live";
    await assert.rejects(runSeed(), /APP_MODE must equal evaluation/);
  } finally {
    if (previousMode === undefined) delete process.env.APP_MODE;
    else process.env.APP_MODE = previousMode;
  }
  console.log("Offline seed guards: live mode refused; default assessment/research hooks perform no data access and report incomplete.");
}

void main().catch(() => { console.error("Offline seed guard check failed."); process.exitCode = 1; });
