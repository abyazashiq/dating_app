/** Owner-only resumable fixture provisioning for the three requested live flows. */
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { open, readFile, rename } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/core/database.generated";
import { seedAssessmentFixtures } from "./seed-assessment";

export const path = "private/lifecycle-smoke.credentials.json";
export type FlowFixture = {
  alias: "first" | "second" | "moderator" | "admin" | "retry";
  id: string; email: string; password: string; displayName: string;
  attempted: boolean; created: boolean; profile: boolean; deleted: boolean;
};
export type FlowJournal = {
  runId: string; projectUrl: string; base: string; fixtures: FlowFixture[];
  prepared: boolean; completed: string[]; values: Record<string, string>;
};
export function config() {
  assert.equal(process.env.SMOKE_FLOW_CONFIRM, "new-fictional-lifecycle-only");
  assert.equal(process.env.SMOKE_BASE_URL, "https://common-ground-evaluation.vercel.app");
  for (const [name, value] of Object.entries({
    APP_MODE: "evaluation", PAYMENT_MODE: "demo", ALLOW_REAL_PAYMENTS: "false", ALLOW_LIVE_SIGNUPS: "false",
  })) assert.equal(process.env[name], value);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const secret = process.env.SUPABASE_SECRET_KEY!;
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  assert.ok(secret?.startsWith("sb_secret_"));
  assert.ok(publishable?.startsWith("sb_publishable_"));
  assert.equal(new URL(url).origin, "https://zmiblgenvquuyvowkruc.supabase.co");
  return { url, secret, publishable, base: process.env.SMOKE_BASE_URL! };
}
export const clientOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
export async function save(journal: FlowJournal) {
  const file = await open(`${path}.tmp`, "w", 0o600);
  try { await file.writeFile(JSON.stringify(journal, null, 2) + "\n"); await file.sync(); }
  finally { await file.close(); }
  await rename(`${path}.tmp`, path);
}
export async function load(): Promise<FlowJournal> {
  const settings = config();
  const journal = JSON.parse(await readFile(path, "utf8")) as FlowJournal;
  assert.equal(journal.projectUrl, settings.url);
  assert.equal(journal.base, settings.base);
  assert.equal(journal.fixtures.length, 5);
  return journal;
}
async function prepare() {
  const settings = config();
  const admin = createClient<Database>(settings.url, settings.secret, clientOptions);
  const seed = JSON.parse(await readFile("private/evaluation.credentials.json", "utf8")) as {
    projectUrl: string; inviteCode: string; inviteExpiresAt: string;
  };
  assert.equal(seed.projectUrl, settings.url);
  assert.ok(Date.parse(seed.inviteExpiresAt) > Date.now());
  let journal: FlowJournal;
  try { journal = await load(); }
  catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
    const runId = randomUUID();
    journal = {
      runId, projectUrl: settings.url, base: settings.base, prepared: false, completed: [], values: {},
      fixtures: (["first", "second", "moderator", "admin", "retry"] as const).map(alias => ({
        alias, id: randomUUID(), email: `cg-flow-${runId}-${alias}@example.invalid`,
        password: `Cg9!${randomBytes(30).toString("base64url")}`,
        displayName: `Flow ${alias} · fictional`, attempted: false, created: false, profile: false, deleted: false,
      })),
    };
    const file = await open(path, "wx", 0o600);
    try { await file.writeFile(JSON.stringify(journal, null, 2) + "\n"); await file.sync(); }
    finally { await file.close(); }
  }
  assert.ok(!journal.fixtures.some(f => f.deleted), "Never recreate or reset an erased fixture");
  if (journal.prepared) { console.log("Fixture preparation already complete; no state replayed."); return; }
  for (const fixture of journal.fixtures) {
    if (fixture.attempted) {
      const existing = await admin.auth.admin.getUserById(fixture.id);
      assert.equal(existing.error, null, "Attempted identities are never recreated");
      assert.equal(existing.data.user?.app_metadata.provider_flow_run, journal.runId);
      assert.equal(existing.data.user?.email, fixture.email);
    } else {
      fixture.attempted = true;
      await save(journal); // Durable randomized identity before the first Auth call.
      const result = await admin.auth.admin.createUser({
        id: fixture.id, email: fixture.email, password: fixture.password, email_confirm: true,
        app_metadata: { provider_flow_run: journal.runId, provider_flow_alias: fixture.alias },
        user_metadata: { invite_code: seed.inviteCode, dob: "1995-06-15", adult_attestation: true,
          terms_version: "2026-12-11", privacy_version: "2026-12-11" },
      });
      assert.equal(result.error, null);
      assert.equal(result.data.user?.id, fixture.id);
    }
    fixture.created = true;
    await save(journal);
    if (["admin", "moderator"].includes(fixture.alias)) {
      const updated = await admin.from("accounts").update({ role: fixture.alias as "admin" | "moderator" })
        .eq("id", fixture.id).eq("status", "active").eq("mode", "evaluation").eq("cohort", "evaluation").select("id,role").single();
      assert.equal(updated.error, null);
      assert.equal(updated.data?.role, fixture.alias);
    }
    if (["first", "second"].includes(fixture.alias) && !fixture.profile) {
      const member = createClient<Database>(settings.url, settings.publishable, clientOptions);
      const login = await member.auth.signInWithPassword({ email: fixture.email, password: fixture.password });
      assert.equal(login.error, null);
      try {
        const identity = await member.rpc("identity_save_profile", {
          p_version: 0, p_profile: { display_name: fixture.displayName, city_id: "bengaluru",
            bio: "Fictional disposable live-flow check, not a real member.", gender: fixture.alias === "first" ? "woman" : "man",
            intention: "long-term", avatar_seed: "grove" },
          p_preferences: { min_age: 24, max_age: 40, genders: ["woman", "man", "nonbinary"],
            city_ids: ["bengaluru"], intentions: ["long-term"] },
        });
        assert.equal(identity.error, null);
        assert.equal(identity.data, 1);
        fixture.profile = true;
        await save(journal);
      } finally { await member.auth.signOut({ scope: "local" }); }
    }
  }
  console.log("Five new journaled fictional identities prepared; only new staff identities assigned test roles. No entitlement or matching scores inserted.");
  const profiles = journal.fixtures.filter(f => ["first", "second"].includes(f.alias)).map(f => ({
    key: f.alias === "first" ? "member-a" : "member-b", userId: f.id,
    scenario: "paid" as const, cityId: "bengaluru", gender: f.alias === "first" ? "woman" as const : "man" as const,
  }));
  const result = await seedAssessmentFixtures({ client: admin, namespace: journal.runId, profiles });
  assert.equal(result.complete, true);
  journal.prepared = true;
  await save(journal);
  console.log("PASS: two new actual-content assessments persisted and independently checked for readiness. Membership still requires demo checkout.");
}
if (require.main === module) void prepare().catch(() => {
  console.error("Live-flow fixture preparation stopped safely. Preserve the private journal; no reset or private diagnostics.");
  process.exitCode = 1;
});
