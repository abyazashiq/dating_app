/**
 * Explicitly confirmed one-shot provider checks. Only creates/deletes its own
 * two fictional disposable identities. Never prints credentials/private bodies.
 * Existing private journal is a stop condition, not permission to reset/replay.
 */
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { open, readFile, rename } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { chromium, type BrowserContext } from "playwright";
import sharp from "sharp";
import type { Database } from "../src/core/database.generated";
import type { OwnArrangements } from "../src/modules/matching/arrangements";

const journalPath = "private/provider-smoke.credentials.json";
let stage = "validate explicit confirmation and safe configuration";
async function main() {
  assert.equal(process.env.SMOKE_DISPOSABLE_CONFIRM, "create-and-delete-new-fictional-fixtures");
  for (const [key, value] of Object.entries({
    APP_MODE: "evaluation", PAYMENT_MODE: "demo", ALLOW_REAL_PAYMENTS: "false", ALLOW_LIVE_SIGNUPS: "false",
  })) assert.equal(process.env[key], value);
  const base = process.env.SMOKE_BASE_URL;
  assert.equal(base, "https://common-ground-evaluation.vercel.app");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  const secret = process.env.SUPABASE_SECRET_KEY!;
  assert.ok(publicKey?.startsWith("sb_publishable_"));
  assert.ok(secret?.startsWith("sb_secret_"));
  const seed = JSON.parse(await readFile("private/evaluation.credentials.json", "utf8")) as {
    projectUrl: string; inviteCode: string; inviteExpiresAt: string;
  };
  assert.equal(url, seed.projectUrl);
  assert.ok(Date.parse(seed.inviteExpiresAt) > Date.now());
  const runId = randomUUID();
  const fixtures = ["owner", "outsider"].map(alias => ({
    alias, id: randomUUID(), email: `cg-private-${runId}-${alias}@example.invalid`,
    password: `Cg9!${randomBytes(30).toString("base64url")}`,
    created: false, deleted: false,
  }));
  const journal = { version: 1, runId, projectUrl: url, base, startedAt: new Date().toISOString(),
    stage, complete: false, fixtures };
  // wx prevents overwriting even an interrupted run or evaluator erasure.
  const handle = await open(journalPath, "wx", 0o600);
  try { await handle.writeFile(JSON.stringify(journal, null, 2) + "\n"); await handle.sync(); }
  finally { await handle.close(); }
  async function checkpoint() {
    journal.stage = stage;
    const file = await open(`${journalPath}.tmp`, "w", 0o600);
    try { await file.writeFile(JSON.stringify(journal, null, 2) + "\n"); await file.sync(); }
    finally { await file.close(); }
    await rename(`${journalPath}.tmp`, journalPath);
  }
  const admin = createClient<Database>(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  for (const fixture of fixtures) {
    stage = `create newly journaled fictional ${fixture.alias}`;
    await checkpoint();
    const created = await admin.auth.admin.createUser({
      id: fixture.id, email: fixture.email, password: fixture.password, email_confirm: true,
      app_metadata: { provider_smoke_run: runId, provider_smoke_alias: fixture.alias },
      user_metadata: {
        invite_code: seed.inviteCode, dob: "1995-06-15", adult_attestation: true,
        terms_version: "2026-12-11", privacy_version: "2026-12-11",
      },
    });
    assert.equal(created.error, null);
    assert.equal(created.data.user?.id, fixture.id);
    fixture.created = true;
    await checkpoint();
  }
  const browser = await chromium.launch({ headless: true, channel: process.env.SMOKE_BROWSER_CHANNEL || undefined });
  const sessions: Array<{ context: BrowserContext; token: string }> = [];
  try {
    async function login(fixture: typeof fixtures[number]) {
      stage = `real browser login for disposable ${fixture.alias}`;
      await checkpoint();
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      await page.goto(`${base}/login`, { waitUntil: "load" });
      await page.getByLabel("Email", { exact: true }).fill(fixture.email);
      await page.getByLabel("Password", { exact: true }).fill(fixture.password);
      const authenticated = page.waitForResponse(r => r.url().startsWith(`${url}/auth/v1/token`) && r.request().method() === "POST");
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      const response = await authenticated;
      assert.equal(response.status(), 200);
      const auth = await response.json() as { access_token: string; user: { id: string } };
      assert.equal(auth.user.id, fixture.id);
      sessions.push({ context, token: auth.access_token });
      await page.waitForURL(u => u.pathname !== "/login");
      return { context, page, token: auth.access_token };
    }
    async function api<T>(context: BrowserContext, path: string, method = "GET", data?: unknown): Promise<T> {
      const response = await context.request.fetch(`${base}/api/v1${path}`, {
        method, headers: { Origin: base! }, ...(data === undefined ? {} : { data }),
      });
      assert.ok(response.headers()["cache-control"]?.includes("no-store"));
      assert.equal(response.status(), 200);
      const envelope = await response.json() as { ok: boolean; data: T };
      assert.equal(envelope.ok, true);
      return envelope.data;
    }
    const [ownerFixture, outsiderFixture] = fixtures;
    const owner = await login(ownerFixture);
    const outsider = await login(outsiderFixture);
    stage = "mounted private declaration save and reload";
    await checkpoint();
    const before = await api<OwnArrangements>(owner.context, "/me/arrangements");
    await owner.page.goto(`${base}/profile/arrangements`, { waitUntil: "load" });
    const save = owner.page.getByRole("button", { name: "Save my private declarations", exact: true });
    await save.waitFor();
    await owner.page.getByRole("checkbox", { name: /^Equal responsibility for chores/ }).check();
    await owner.page.getByRole("checkbox", { name: /^Separate discretionary spending/ }).check();
    await owner.page.getByRole("button", { name: "Add a destination (up to three)", exact: true }).click();
    await owner.page.getByRole("combobox", { name: /^Destination/ }).selectOption("pune");
    const year = new Date().getUTCFullYear() + 1;
    await owner.page.getByLabel("Earliest moving date", { exact: true }).fill(`${year}-01-01`);
    await owner.page.getByLabel("Latest moving date", { exact: true }).fill(`${year}-06-01`);
    await save.click();
    await owner.page.getByText("Your private alternatives were saved.", { exact: true }).waitFor();
    const saved = await api<OwnArrangements>(owner.context, "/me/arrangements");
    assert.equal(saved.profileVersion, before.profileVersion + 1);
    assert.deepEqual(saved.declarations.household, ["equal_protected_careers"]);
    assert.deepEqual(saved.declarations.finances, ["separate_discretionary_shared_bills"]);
    assert.deepEqual(saved.declarations.relocation, [{ cityId: "pune", earliest: `${year}-01-01`, latest: `${year}-06-01` }]);
    await owner.page.reload({ waitUntil: "load" });
    await save.waitFor();
    assert.equal(await owner.page.getByRole("checkbox", { name: /^Equal responsibility for chores/ }).isChecked(), true);
    assert.equal(await owner.page.getByLabel("Earliest moving date", { exact: true }).inputValue(), `${year}-01-01`);
    stage = "same-revision concurrent arrangement saves";
    await checkpoint();
    const variants = [
      { ...saved.declarations, finances: [] },
      { ...saved.declarations, household: [] },
    ];
    const races = await Promise.all(variants.map(declarations => owner.context.request.put(`${base}/api/v1/me/arrangements`, {
      headers: { Origin: base! }, data: { declarations, version: saved.profileVersion },
    })));
    assert.deepEqual(races.map(r => r.status()).sort(), [200, 409]);
    assert.ok(races.every(r => r.headers()["cache-control"]?.includes("no-store")));
    const winner = races.findIndex(r => r.status() === 200);
    const current = await api<OwnArrangements>(owner.context, "/me/arrangements");
    assert.equal(current.profileVersion, saved.profileVersion + 1);
    assert.deepEqual(current.declarations, variants[winner]);
    stage = "populated owner and outsider direct REST isolation and write denial";
    await checkpoint();
    const authHeaders = (token: string) => ({ apikey: publicKey, Authorization: `Bearer ${token}` });
    const endpoint = `${url}/rest/v1/matching_arrangements?select=user_id,declarations&user_id=eq.${ownerFixture.id}`;
    const ownRows = await owner.context.request.get(endpoint, { headers: authHeaders(owner.token) });
    assert.equal(ownRows.status(), 200);
    const rows = await ownRows.json() as Array<{ user_id: string; declarations: unknown }>;
    assert.equal(rows.length, 1);
    assert.equal(rows[0].user_id, ownerFixture.id);
    assert.deepEqual(rows[0].declarations, current.declarations);
    const hidden = await outsider.context.request.get(endpoint, { headers: authHeaders(outsider.token) });
    assert.equal(hidden.status(), 200);
    assert.deepEqual(await hidden.json(), []);
    const directWrite = await owner.context.request.patch(endpoint, {
      headers: authHeaders(owner.token), data: { declarations: saved.declarations },
    });
    assert.ok([401, 403].includes(directWrite.status()));
    assert.deepEqual(await api(owner.context, "/me/arrangements"), current);
    console.log("PASS: disposable mounted declaration save/reload; concurrent same-version writes have one winner; populated owner/outsider REST isolation and direct-write denial.");
    stage = "actual hosted image normalization, private stream and outsider denial";
    await checkpoint();
    // Synthetic pixels only; never use a real portrait.
    const image = await sharp({ create: { width: 48, height: 48, channels: 3, background: "#a48c65" } }).png().toBuffer();
    const uploaded = await owner.context.request.post(`${base}/api/v1/media/profile`, {
      headers: { Origin: base! }, multipart: { file: { name: "fictional-smoke.png", mimeType: "image/png", buffer: image } },
    });
    assert.equal(uploaded.status(), 200);
    assert.ok(uploaded.headers()["cache-control"]?.includes("no-store"));
    const media = (await uploaded.json() as { data: { id: string } }).data;
    assert.match(media.id, /^[0-9a-f-]{36}$/i);
    const photo = await owner.context.request.get(`${base}/api/v1/media/${media.id}`);
    assert.equal(photo.status(), 200);
    assert.ok(photo.headers()["content-type"]?.startsWith("image/jpeg"));
    assert.ok(photo.headers()["cache-control"]?.includes("no-store"));
    const bytes = await photo.body();
    assert.equal(bytes.subarray(0, 3).toString("hex"), "ffd8ff");
    const metadata = await sharp(bytes).metadata();
    assert.equal(metadata.exif, undefined);
    const forbidden = await outsider.context.request.get(`${base}/api/v1/media/${media.id}`);
    assert.equal(forbidden.status(), 404);
    assert.ok(forbidden.headers()["cache-control"]?.includes("no-store"));
    const stored = await admin.from("media").select("path").eq("id", media.id).eq("user_id", ownerFixture.id).single();
    assert.equal(stored.error, null);
    assert.ok(stored.data?.path.startsWith(`${ownerFixture.id}/`));
    const path = stored.data!.path;
    const publicAccess = await outsider.context.request.get(`${url}/storage/v1/object/public/profile-media/${path}`);
    assert.ok([400, 401, 403, 404].includes(publicAccess.status()));
    console.log("PASS: actual Storage upload and PNG-to-JPEG normalization, metadata stripping, private no-store stream, outsider denial and public-bucket URL denial.");
    stage = "own export contains saved declarations";
    await checkpoint();
    const exported = await api<{ sections: { account: { id: string } }; matchingArrangements: unknown }>(owner.context, "/privacy/export", "POST", {});
    assert.equal(exported.sections.account.id, ownerFixture.id);
    assert.deepEqual(exported.matchingArrangements, current.declarations);
    stage = "wrong-password erasure denial leaves saved data intact";
    await checkpoint();
    const wrongPassword = await owner.context.request.post(`${base}/api/v1/privacy/deletion`, {
      headers: { Origin: base! }, data: { password: "not-the-generated-password", confirmation: "DELETE MY ACCOUNT" },
    });
    assert.equal(wrongPassword.status(), 403);
    assert.deepEqual(await api(owner.context, "/me/arrangements"), current);
    stage = "reauthenticated disposable-only erasure and provider cleanup";
    await checkpoint();
    for (const [fixture, session] of [[ownerFixture, owner], [outsiderFixture, outsider]] as const) {
      assert.equal(fixture.created, true);
      assert.equal(fixture.deleted, false);
      const erased = await api<{ hidden: boolean; status: string }>(session.context, "/privacy/deletion", "POST", {
        password: fixture.password, confirmation: "DELETE MY ACCOUNT",
      });
      assert.equal(erased.hidden, true);
      assert.equal(erased.status, "completed");
      fixture.deleted = true;
      await checkpoint();
      const auth = await admin.auth.admin.getUserById(fixture.id);
      assert.equal(auth.error?.code, "user_not_found");
      const declarations = await admin.from("matching_arrangements").select("user_id").eq("user_id", fixture.id);
      assert.equal(declarations.error, null);
      assert.deepEqual(declarations.data, []);
      const stale = await session.context.request.get(`${url}/rest/v1/matching_arrangements?select=user_id&user_id=eq.${fixture.id}`, {
        headers: authHeaders(session.token),
      });
      assert.ok([200, 401, 403].includes(stale.status()));
      if (stale.status() === 200) assert.deepEqual(await stale.json(), []);
      const signedOut = await session.context.request.get(`${base}/api/v1/me/arrangements`);
      assert.ok([401, 403].includes(signedOut.status()));
      assert.ok(signedOut.headers()["cache-control"]?.includes("no-store"));
    }
    const removed = await admin.storage.from("profile-media").download(path);
    assert.ok(removed.error);
    assert.equal(removed.data, null);
    const mediaRows = await admin.from("media").select("id").eq("id", media.id);
    assert.equal(mediaRows.error, null);
    assert.deepEqual(mediaRows.data, []);
    stage = "completed disposable provider smoke";
    journal.complete = true;
    await checkpoint();
    console.log("PASS: own export, password reauthentication, both disposable deletions completed, actual Auth/Storage erasure verified, declarations/media purged and stale access denied.");
  } finally {
    for (const session of sessions) {
      try {
        await session.context.request.post(`${url}/auth/v1/logout?scope=local`, {
          headers: { apikey: publicKey, Authorization: `Bearer ${session.token}` },
        });
      } catch { /* No secrets or provider diagnostics in public output. */ }
    }
    await browser.close();
  }
}
void main().catch(() => {
  console.error(`Disposable provider smoke stopped at: ${stage}. Preserve the private journal; no reset or automatic replay was performed.`);
  process.exitCode = 1;
});
