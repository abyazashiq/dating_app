/** Small integration guard: docs must retain master acceptance IDs and real links. */
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, extname, relative, resolve } from "node:path";
import { allQuestionVersions, featureDefinitions, questions } from "../src/modules/assessment";

async function files(directory: string, extension: string): Promise<string[]> {
  const result: string[] = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) result.push(...await files(path, extension));
    else if (extname(path) === extension) result.push(path);
  }
  return result;
}
async function main() {
  const master = await readFile("ReadMeSetupCodebase.md", "utf8");
  const checklist = await readFile("docs/FEATURE_CHECKLIST.md", "utf8");
  const ids = (text: string) => [...text.matchAll(/^- \[[ x]\] ([A-Z]\d{2})\b/gm)].map(match => match[1]);
  assert.deepEqual(ids(checklist), ids(master), "Checklist must preserve every master ID in order");
  assert.equal(new Set(ids(checklist)).size, 47, "Do not duplicate or drop acceptance requirements");
  const queue = await readFile("docs/REMAINING_WORK.md", "utf8");
  const migrations = (await readdir("supabase/migrations")).filter(name => name.endsWith(".sql"));
  assert.equal(Number(queue.match(/^Current migration inventory: (\d+) versioned SQL files\.$/m)?.[1]), migrations.length,
    "Update the current source migration inventory whenever adding a migration (not a hosted-application claim)");
  const coverage = await readFile("docs/FEATURE_COVERAGE.md", "utf8");
  const inventory = coverage.match(/^Current inventory: (\d+) features; (\d+) current questions; (\d+) question versions\.$/m);
  assert.deepEqual(inventory?.slice(1).map(Number), [featureDefinitions.length, questions.length, allQuestionVersions.length],
    "Coverage inventory must match actual immutable/current content");
  for (let i = 1; i <= 22; i++) {
    const id = `W${String(i).padStart(2, "0")}`;
    assert.equal([...queue.matchAll(new RegExp(`^\\| ${id} `, "gm"))].length, 1, `${id} needs exactly one canonical queue row`);
  }
  const documents = [resolve("README.md"), resolve("AGENTS.md"), resolve("ReadMeSetupCodebase.md"),
    ...await files("docs", ".md"), ...await files("src/modules", ".md"),
    ...await files("src/content", ".md"), ...await files("components", ".md")];
  for (const path of documents) {
    const text = await readFile(path, "utf8");
    // Inline Markdown links only. External URLs/fragments are not probed as a
    // network/availability test; code examples and backtick path lists are not links.
    for (const match of text.matchAll(/\[[^\]\n]+\]\(([^)\s]+)\)/g)) {
      const link = match[1];
      if (/^(?:[a-z]+:|#|\/)/i.test(link)) continue;
      const target = decodeURIComponent(link.split("#")[0]);
      if (!target) continue;
      assert.ok(await stat(resolve(dirname(path), target)).catch(() => null), `${path}: broken local link ${link}`);
    }
  }
  for (let moduleNumber = 0; moduleNumber <= 12; moduleNumber++) {
    const id = String(moduleNumber).padStart(2, "0");
    assert.ok((await readdir("docs/modules")).some(name => name.startsWith(`${id}-`)), `Missing module packet M${id}`);
    assert.ok(await stat(`docs/progress/M${id}.md`).catch(() => null), `Missing progress M${id}`);
  }
  const publicSubpaths = new Set(["assessment/server", "assessment/ui", "games/ui", "games/api", "chat/ui", "chat/media", "chat/media-ui"]);
  for (const path of [...await files("src/modules", ".ts"), ...await files("src/modules", ".tsx")]) {
    const ownDomain = relative(resolve("src/modules"), path).split(/[\\/]/)[0];
    const text = await readFile(path, "utf8");
    for (const match of text.matchAll(/from\s+["']@\/src\/modules\/([^"']+)["']/g)) {
      const target = match[1], domain = target.split("/")[0];
      assert.ok(domain === ownDomain || !target.includes("/") || publicSubpaths.has(target),
        `${path}: cross-domain internal import ${target}; export a documented public seam`);
    }
  }
  console.log(`PASS: 47 master checklist IDs, 22 work packages, ${migrations.length} source migrations, current/versioned content inventory, ${documents.length} documentation link checks, 13 handoffs and public module alias imports`);
}
main().catch(error => { console.error(error instanceof Error ? error.message : "Documentation validation failed"); process.exitCode = 1; });
