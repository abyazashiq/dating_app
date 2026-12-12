/**
 * Privileged, evaluation-only fixture bootstrap. Does not load any .env file.
 * Run with owner-injected process environment; never expose this module to Next.
 */
import { createHash, randomBytes } from "node:crypto";
import { mkdir, open, readFile, rename, chmod, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { seedAssessmentFixtures } from "./seed-assessment";
import { seedResearchFixtures } from "./seed-research";
export { seedAssessmentFixtures, seedResearchFixtures };

const VERSION = "m12-v1";
const POLICY = "2026-12-11";
type Scenario = "paid" | "free" | "no-supply" | "moderator";
export interface SeedProfile {
  key: string;
  userId: string;
  scenario: Scenario;
  cityId: string;
  gender: "woman" | "man" | "nonbinary";
}
export interface SeedContext {
  client: SupabaseClient;
  /** Isolated moderator session for actor-guarded aggregate RPCs, no credentials. */
  researchClient?: SupabaseClient;
  profiles: readonly SeedProfile[];
  /** Adapters must use their own immutable idempotency keys and preserve edits. */
  namespace: string;
}
export interface IntegrationResult {
  complete: boolean;
  detail: string;
}
export type SeedIntegration = (context: SeedContext) => Promise<IntegrationResult>;
export interface SeedIntegrations {
  assessment?: SeedIntegration;
  research?: SeedIntegration;
}
interface Fixture {
  key: string;
  email: string;
  password: string;
  userId?: string;
  initialized: boolean;
  scenario: Scenario;
  cityId: string;
  gender: SeedProfile["gender"];
  displayName: string;
}
interface Journal {
  version: string;
  journalId: string;
  projectUrl: string;
  inviteCode: string;
  inviteExpiresAt: string;
  fixtures: Fixture[];
  integrations: Record<string, IntegrationResult>;
}

const names = [
  "Aster", "Birch", "Cedar", "Dune", "Ember", "Fern", "Grove", "Harbor",
  "Indigo", "Juniper", "Kite", "Linden", "Maple", "North", "Olive",
  "Pebble", "Quartz", "River", "Sage", "Tamarind", "Umber", "Vale",
  "Willow", "Yarrow", "Zephyr",
];
const hobbies = ["slow walks and sketching", "board games and cooking", "books and gardens",
  "weekend trails and music", "films and learning something new"];
export const supplyFixtureKeys = Array.from({ length: 6 }, (_, index) => `supply-${index + 1}`);
const supplyNames = ["Acacia", "Bay", "Clover", "Dahlia", "Elm", "Fennel"];

/** Additive repair for the originally under-supplied A/B story. Never edit an old fixture. */
function appendSupplyFixtures(journal: Journal): boolean {
  let changed = false;
  for (const [index, key] of supplyFixtureKeys.entries()) {
    if (journal.fixtures.some(fixture => fixture.key === key)) continue;
    journal.fixtures.push({
      key, email: `cg-${VERSION}-${key}@example.invalid`,
      password: `Cg7!${randomBytes(30).toString("base64url")}`, initialized: false,
      scenario: "paid", cityId: "bengaluru", gender: index % 2 ? "man" : "woman",
      displayName: `${supplyNames[index]} · fictional`,
    });
    changed = true;
  }
  if (changed) {
    // Only the adapter checkpoint is reopened. Original accounts/responses/
    // memberships and all credentials remain untouched and provenance-checked.
    journal.integrations.assessment = { complete: false, detail: "Additive authored supply fixtures need real assessment verification." };
  }
  return changed;
}

function uuid(key: string): string {
  const h = createHash("sha256").update(`${VERSION}:${key}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}
function checkEnvironment(): { url: string; key: string } {
  for (const [name, expected] of Object.entries({
    APP_MODE: "evaluation", PAYMENT_MODE: "demo",
    ALLOW_REAL_PAYMENTS: "false", ALLOW_LIVE_SIGNUPS: "false",
    SEED_CONFIRM: "fictional-evaluation-only",
  })) {
    if (process.env[name] !== expected) throw new Error(`${name} must equal ${expected}`);
  }
  const url = new URL(required("NEXT_PUBLIC_SUPABASE_URL"));
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(url.hostname)) {
    throw new Error("Remote Supabase requires HTTPS");
  }
  const key = required("SUPABASE_SECRET_KEY");
  if (!key.startsWith("sb_secret_")) throw new Error("SUPABASE_SECRET_KEY must be a modern Supabase secret key");
  return { url: url.origin, key };
}
function newJournal(projectUrl: string): Journal {
  const fixtures: Fixture[] = names.map((name, i) => ({
    key: i === 0 ? "member-a" : i === 1 ? "member-b" : `community-${i + 1}`,
    email: `cg-${VERSION}-${i + 1}@example.invalid`,
    password: `Cg7!${randomBytes(30).toString("base64url")}`,
    initialized: false, scenario: "paid", cityId: "bengaluru",
    gender: i % 2 === 0 ? "woman" : "man", displayName: `${name} · fictional`,
  }));
  for (const scenario of ["free", "no-supply", "moderator"] as const) {
    fixtures.push({
      key: scenario, email: `cg-${VERSION}-${scenario}@example.invalid`,
      password: `Cg7!${randomBytes(30).toString("base64url")}`, initialized: false,
      scenario, cityId: scenario === "no-supply" ? "kolkata" : "bengaluru",
      gender: "nonbinary", displayName: `Demo ${scenario} · fictional`,
    });
  }
  return {
    version: VERSION, journalId: randomBytes(24).toString("hex"),
    projectUrl, inviteCode: randomBytes(32).toString("base64url"),
    inviteExpiresAt: new Date(Date.now() + 30 * 86400_000).toISOString(),
    fixtures, integrations: {},
  };
}
async function saveJournal(path: string, journal: Journal): Promise<void> {
  const temp = `${path}.tmp`;
  const handle = await open(temp, "w", 0o600);
  try {
    await handle.writeFile(`${JSON.stringify(journal, null, 2)}\n`);
    await handle.sync();
  } finally { await handle.close(); }
  await rename(temp, path);
  await chmod(path, 0o600);
}
async function check<T extends { data: unknown; error: unknown }>(operation: PromiseLike<T>, step: string): Promise<T["data"]> {
  const { data, error } = await operation;
  // Do not echo provider errors: they can contain private query/metadata values.
  if (error) throw new Error(`Seed operation failed: ${step}. Inspect securely with the owner; no reset was performed.`);
  return data;
}

async function initializeFixture(client: SupabaseClient, fixture: Fixture, index: number): Promise<void> {
  const id = fixture.userId!;
  const account = await check(client.from("accounts").select("mode,cohort,status,role,discovery_state,profile_version,onboarding_complete")
    .eq("id", id).single(), "verify evaluation account");
  if (!account || account.mode !== "evaluation" || account.cohort !== "evaluation") {
    throw new Error("Refusing non-evaluation fixture");
  }
  // A recovered Auth account may already have evaluator edits. Never repair over them.
  if (account.status !== "active" || account.role !== "member" || account.discovery_state !== "onboarding" ||
    account.profile_version !== 0 || account.onboarding_complete) return;
  const paid = fixture.scenario === "paid";
  if (paid) {
    const plan = await check(client.from("plans").select("id,credits,active_days")
      .eq("id", "groundwork-v1").single(), "read actual fixture plan");
    if (!plan) throw new Error("Fixture plan is missing");
    const membershipId = uuid(`${fixture.key}:membership`);
    // Bootstrap grants are NOT checkout receipts. Deterministic keys allow crash recovery;
    // ignoreDuplicates never reactivates spent/revoked/expired memberships.
    await check(client.from("memberships").upsert({
      id: membershipId, user_id: id, order_id: null, plan_id: plan.id,
      credits_granted: plan.credits, active_days: plan.active_days,
      clock_started_at: new Date().toISOString(), status: "active",
    }, { onConflict: "id", ignoreDuplicates: true }), "insert bootstrap membership");
    const membership = await check(client.from("memberships").select("user_id,credits_granted")
      .eq("id", membershipId).single(), "verify bootstrap membership ownership");
    if (!membership || membership.user_id !== id) throw new Error("Fixture membership ownership conflict");
    await check(client.from("credit_entries").upsert({
      id: uuid(`${fixture.key}:grant`), user_id: id, membership_id: membershipId,
      event_key: `${VERSION}:${fixture.key}:bootstrap-grant`, kind: "grant",
      available_delta: membership.credits_granted, reserved_delta: 0, consumed_delta: 0,
    }, { onConflict: "event_key", ignoreDuplicates: true }), "insert unique bootstrap grant");
  }
  // Free stays genuinely fresh (no profile, no evidence, no entitlement).
  if (fixture.scenario === "free") return;
  await check(client.from("member_profiles").upsert({
    user_id: id, display_name: fixture.displayName, city_id: fixture.cityId,
    bio: `Fictional evaluation profile, not a real member. I enjoy ${hobbies[index % hobbies.length]}.`,
    gender: fixture.gender, intention: "long-term",
    avatar_seed: ["sunrise", "tide", "grove", "clay"][index % 4],
  }, { onConflict: "user_id", ignoreDuplicates: true }), "insert fictional profile");
  await check(client.from("partner_preferences").upsert({
    user_id: id, min_age: 24, max_age: 40,
    genders: ["woman", "man", "nonbinary"], city_ids: [fixture.cityId],
    intentions: ["long-term"],
  }, { onConflict: "user_id", ignoreDuplicates: true }), "insert declared fixture preferences");
  // Compare-and-set prevents touching an account that was edited during bootstrap.
  await check(client.from("accounts").update({
    onboarding_complete: true, profile_version: 1,
    discovery_state: paid ? "active" : fixture.scenario === "no-supply" ? "waiting" : "onboarding",
    ...(fixture.scenario === "moderator" ? { role: "moderator" } : {}),
  }).eq("id", id).eq("profile_version", 0).eq("onboarding_complete", false)
    .eq("status", "active").eq("role", "member").eq("discovery_state", "onboarding"),
  "initialize untouched evaluation account");
}

/**
 * Importable seam: await runSeed({ assessment, research }).
 * Adapters receive only IDs/scenarios/client, never the private password journal.
 */
export async function runSeed(integrations: SeedIntegrations = {}): Promise<Journal["integrations"]> {
  const { url, key } = checkEnvironment();
  const root = resolve(__dirname, "..");
  const directory = resolve(root, "private");
  const path = resolve(directory, "evaluation.credentials.json");
  await mkdir(directory, { recursive: true, mode: 0o700 });
  // Existing .gitignore covers /private and *.credentials.json; no caller override.
  const lockPath = resolve(directory, "seed.lock");
  const lock = await open(lockPath, "wx", 0o600);
  try {
    let journal: Journal;
    try {
      journal = JSON.parse(await readFile(path, "utf8")) as Journal;
      await chmod(path, 0o600);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      journal = newJournal(url);
      // Persist passwords BEFORE Auth calls, so interrupted creation can recover.
      await saveJournal(path, journal);
    }
    if (journal.version !== VERSION || journal.projectUrl !== url || !journal.journalId) {
      throw new Error("Private journal belongs to a different seed version/project; refusing to continue");
    }
    if (appendSupplyFixtures(journal)) await saveJournal(path, journal);
    const client = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
    const hash = createHash("sha256").update(journal.inviteCode).digest("hex");
    await check(client.from("invites").upsert({
      id: uuid("invite"), code_hash: hash, cohort: "evaluation",
      expires_at: journal.inviteExpiresAt, max_uses: 100,
    }, { onConflict: "id", ignoreDuplicates: true }), "insert hashed invitation");
    const invitation = await check(client.from("invites").select("code_hash,cohort")
      .eq("id", uuid("invite")).single(), "verify invitation provenance");
    if (!invitation || invitation.code_hash !== hash || invitation.cohort !== "evaluation") {
      throw new Error("Invitation/journal conflict; restore the original private journal");
    }

    // Paginate once. Never replace/reset an existing Auth password or account.
    const existing = new Map<string, { id: string; app_metadata: Record<string, unknown> }>();
    for (let page = 1; ; page++) {
      const data = await check(client.auth.admin.listUsers({ page, perPage: 1000 }), "list Auth fixtures");
      for (const user of data.users) if (user.email) existing.set(user.email, user);
      if (data.users.length < 1000) break;
    }
    for (const [index, fixture] of journal.fixtures.entries()) {
      const found = existing.get(fixture.email);
      if (found) {
        if (found.app_metadata.seed_namespace !== VERSION || found.app_metadata.seed_fixture !== fixture.key ||
          found.app_metadata.seed_journal !== journal.journalId ||
          (fixture.userId && fixture.userId !== found.id)) {
          throw new Error("Auth fixture collision; refusing to adopt or overwrite existing user");
        }
        fixture.userId = found.id;
      } else {
        if (fixture.userId) throw new Error("Previously seeded Auth account was removed; refusing to recreate evaluator deletion");
        const data = await check(client.auth.admin.createUser({
          email: fixture.email, password: fixture.password, email_confirm: true,
          app_metadata: { seed_namespace: VERSION, seed_fixture: fixture.key, seed_journal: journal.journalId },
          user_metadata: {
            invite_code: journal.inviteCode, adult_attestation: true,
            terms_version: POLICY, privacy_version: POLICY,
            dob: `${1994 + index % 6}-06-15`,
          },
        }), "create confirmed fictional Auth user");
        if (!data.user) throw new Error("Auth did not return created user");
        fixture.userId = data.user.id;
        await saveJournal(path, journal);
      }
      if (!fixture.initialized) {
        await initializeFixture(client, fixture, index);
        fixture.initialized = true;
        await saveJournal(path, journal);
      }
    }
    const profiles: SeedProfile[] = journal.fixtures.map(f => ({
      key: f.key, userId: f.userId!, scenario: f.scenario, cityId: f.cityId, gender: f.gender,
    }));
    const context: SeedContext = { client, profiles, namespace: VERSION };
    for (const [name, adapter] of [
      ["assessment", integrations.assessment ?? seedAssessmentFixtures],
      ["research", integrations.research ?? seedResearchFixtures],
    ] as const) {
      // Completed adapters are not replayed. Incomplete adapters must be resumable.
      if (!journal.integrations[name]?.complete) {
        let researchClient: SupabaseClient | undefined;
        try {
          if (name === "research") {
            const moderator = journal.fixtures.find(fixture => fixture.scenario === "moderator");
            if (!moderator?.userId) throw new Error("Moderator fixture missing");
            researchClient = createClient(url, required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"), {
              auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
            });
            const login = await check(researchClient.auth.signInWithPassword({
              email: moderator.email, password: moderator.password,
            }), "authenticate seed moderator for aggregate verification");
            if (!login.user || login.user.id !== moderator.userId) throw new Error("Moderator session identity mismatch");
          }
          journal.integrations[name] = await adapter({ ...context, researchClient });
        } finally {
          // Revoke only this temporary seed session, never evaluator sessions.
          if (researchClient) await researchClient.auth.signOut({ scope: "local" });
        }
        await saveJournal(path, journal);
      }
    }
    return journal.integrations;
  } finally {
    await lock.close();
    await unlink(lockPath);
  }
}

async function loadAdapter(variable: string, exportName: string): Promise<SeedIntegration | undefined> {
  const modulePath = process.env[variable];
  if (!modulePath) return undefined;
  const adapterModule = await import(pathToFileURL(resolve(modulePath)).href);
  if (typeof adapterModule[exportName] !== "function") throw new Error(`${variable} must export ${exportName}`);
  return adapterModule[exportName] as SeedIntegration;
}

async function main(): Promise<void> {
  try {
    const result = await runSeed({
      assessment: await loadAdapter("SEED_ASSESSMENT_MODULE", "seedAssessmentFixtures"),
      research: await loadAdapter("SEED_RESEARCH_MODULE", "seedResearchFixtures"),
    });
    console.log("Evaluation identity/bootstrap complete. Credentials: private/evaluation.credentials.json (do not publish).");
    for (const [name, status] of Object.entries(result)) {
      console.log(`${name}: ${status.complete ? "complete" : "BLOCKED"}`);
    }
    if (Object.values(result).some(status => !status.complete)) process.exitCode = 2;
  } catch (error) {
    // Dynamic adapter/provider errors may include credentials. Only our safe errors
    // are useful internally; public CLI output intentionally stays generic.
    void error;
    console.error("Seed stopped safely. Verify required environment, migrations, private journal and adapter configuration with the owner. No reset was performed.");
    process.exitCode = 1;
  }
}

if (require.main === module) void main();
