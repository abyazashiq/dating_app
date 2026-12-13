/**
 * Owner-only provider smoke using the ignored seed journal. No secrets, tokens,
 * screenshots or response bodies are printed. Leaves interests/credits untouched;
 * availability/discovery refreshes persist real matching projections/allocation.
 * Requires a running production app connected to the journal's hosted project.
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium, type BrowserContext } from "playwright";
import type { Availability, Recommendation } from "../src/modules/matching/types";
import { arrangementsSchema, type OwnArrangements } from "../src/modules/matching/arrangements";

type Fixture = { key: string; email: string; password: string; userId: string; displayName: string };
type Journal = {
  projectUrl: string; fixtures: Fixture[];
  integrations: Record<string, { complete: boolean }>;
};
let stage = "validate private configuration";

async function main() {
  const base = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3210";
  const destination = new URL(base);
  const local = destination.protocol === "http:" &&
    ["127.0.0.1", "localhost"].includes(destination.hostname);
  const production = destination.origin === "https://common-ground-evaluation.vercel.app";
  assert.ok((local || production) && !destination.username && !destination.password &&
    destination.pathname === "/" && !destination.search && !destination.hash,
  "Smoke credentials are restricted to localhost or the exact authorized production HTTPS origin");
  const journal = JSON.parse(await readFile("private/evaluation.credentials.json", "utf8")) as Journal;
  assert.equal(journal.projectUrl, process.env.NEXT_PUBLIC_SUPABASE_URL);
  assert.equal(journal.integrations.assessment?.complete, true);
  assert.equal(journal.integrations.research?.complete, true);
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  assert.ok(publicKey);
  assert.ok(publicKey.startsWith("sb_publishable_"));
  const fixture = (key: string) => {
    const value = journal.fixtures.find(item => item.key === key);
    assert.ok(value?.userId);
    return value;
  };
  const browser = await chromium.launch({
    headless: true, channel: process.env.SMOKE_BROWSER_CHANNEL || undefined,
  });
  const sessions: Array<{ context: BrowserContext; token: string }> = [];
  try {
    async function login(key: string) {
      stage = `independent browser login: ${key}`;
      const credentials = fixture(key);
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      await page.goto(`${base}/login`, { waitUntil: "load" });
      await page.getByLabel("Email", { exact: true }).fill(credentials.email);
      await page.getByLabel("Password", { exact: true }).fill(credentials.password);
      const response = page.waitForResponse(result =>
        result.url().startsWith(`${journal.projectUrl}/auth/v1/token`) &&
        result.request().method() === "POST");
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      const authResponse = await response;
      assert.equal(authResponse.status(), 200);
      const auth = await authResponse.json() as { access_token: string; user: { id: string } };
      assert.equal(auth.user.id, credentials.userId);
      assert.ok(auth.access_token);
      sessions.push({ context, token: auth.access_token });
      await page.waitForURL(url => url.pathname !== "/login", { timeout: 30000 });
      const me = await api<{ account: { id: string } }>(context, "/me");
      assert.equal(me.account.id, credentials.userId);
      return { context, page, token: auth.access_token };
    }
    async function api<T>(context: BrowserContext, path: string, method: "GET" | "POST" = "GET"): Promise<T> {
      const response = await context.request.fetch(`${base}/api/v1${path}`, {
        method, headers: { Origin: base }, ...(method === "POST" ? { data: {} } : {}),
      });
      assert.ok(response.headers()["cache-control"]?.includes("no-store"));
      if (response.status() !== 200) {
        const failure = await response.json() as { error?: { code?: string } };
        const code = failure.error?.code;
        console.error(`Provider smoke API denial: ${method} ${path}, HTTP ${response.status()}, code ${code && /^[A-Z_]+$/.test(code) ? code : "UNAVAILABLE"}.`);
      }
      assert.equal(response.status(), 200);
      const body = await response.json() as { ok: boolean; data: T };
      assert.equal(body.ok, true);
      return body.data;
    }
    const a = await login("member-a");
    const b = await login("member-b");
    stage = "provider-backed availability and bilateral recommendations";
    for (const [session, partner, alias] of [[a, fixture("member-b"), "member-a"], [b, fixture("member-a"), "member-b"]] as const) {
      stage = `${alias}: refresh actual availability`;
      const availability = await api<Availability>(session.context, "/availability/refresh", "POST");
      stage = `${alias}: require readiness and sufficient supply`;
      assert.equal(availability.ready, true);
      assert.equal(availability.sufficient, true);
      stage = `${alias}: refresh actual discovery`;
      const cards = await api<Recommendation[]>(session.context, "/discover/refresh", "POST");
      stage = `${alias}: validate batch and reciprocal recommendation`;
      assert.ok(cards.length >= 1 && cards.length <= 5);
      assert.ok(cards.some(card => card.display_name === partner.displayName));
      assert.ok(cards.every(card => card.fictional === true));
      stage = `${alias}: require fresh connection and credit state`;
      assert.deepEqual(await api(session.context, "/connections"), []);
      const balance = await api<{ reserved: number; consumed: number }>(session.context, "/membership/me");
      assert.equal(balance.reserved, 0);
      assert.equal(balance.consumed, 0);
      await session.page.reload({ waitUntil: "load" });
      assert.ok(!(new URL(session.page.url())).pathname.includes("login"));
    }
    console.log("PASS: independent real A/B browser logins, persisted sessions, sufficient supply, bilateral recommendations, no connections/reserved/consumed credits.");
    stage = "direct provider row isolation";
    const privateRows = await a.context.request.get(
      `${journal.projectUrl}/rest/v1/member_profiles?select=user_id&user_id=eq.${fixture("member-b").userId}`,
      { headers: { apikey: publicKey, Authorization: `Bearer ${a.token}` } },
    );
    assert.equal(privateRows.status(), 200);
    assert.deepEqual(await privateRows.json(), []);
    console.log("PASS: real user JWT cannot directly read the other member's profile through REST.");
    if (process.env.SMOKE_OWN_DATA === "true") {
      stage = "own-only arrangements API, mounted controls and unchanged draft";
      const before = await api<OwnArrangements>(a.context, "/me/arrangements");
      arrangementsSchema.parse(before.declarations);
      assert.ok(Number.isInteger(before.profileVersion));
      await a.page.goto(`${base}/profile/arrangements`, { waitUntil: "load" });
      stage = "arrangements mounted controls become ready";
      await a.page.getByRole("button", { name: "Save my private declarations", exact: true }).waitFor();
      stage = "arrangements checkbox count and mobile overflow";
      assert.equal(await a.page.locator('input[type="checkbox"]').count(), 4);
      assert.equal(await a.page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      // Exercise the controlled draft only; never save evaluator declarations.
      stage = "arrangements controlled date/city draft";
      const add = a.page.getByRole("button", { name: "Add a destination (up to three)", exact: true });
      if (await add.isDisabled()) await a.page.getByRole("button", { name: "Remove this destination", exact: true }).last().click();
      await add.click();
      // A wrapping native label includes option text in its accessible name.
      await a.page.getByRole("combobox", { name: /^Destination/ }).last().selectOption("pune");
      await a.page.getByLabel("Earliest moving date", { exact: true }).last().fill("2027-01-01");
      await a.page.getByLabel("Latest moving date", { exact: true }).last().fill("2027-03-01");
      await a.page.reload({ waitUntil: "load" });
      stage = "arrangements draft discard after reload";
      await a.page.getByRole("button", { name: "Save my private declarations", exact: true }).waitFor();
      assert.deepEqual(await api(a.context, "/me/arrangements"), before, "Draft edits must not persist without a save");
      for (const [headers, data, status] of [
        [{ Origin: "https://untrusted.invalid" }, { declarations: before.declarations, version: before.profileVersion }, 403],
        [{ Origin: base }, { declarations: before.declarations, version: before.profileVersion, userId: fixture("member-b").userId }, 400],
      ] as const) {
        stage = `arrangements expected HTTP ${status} denial`;
        const rejected = await a.context.request.put(`${base}/api/v1/me/arrangements`, { headers, data });
        assert.equal(rejected.status(), status);
        assert.ok(rejected.headers()["cache-control"]?.includes("no-store"));
      }
      assert.deepEqual(await api(a.context, "/me/arrangements"), before);
      stage = "own export includes private declarations without partner account";
      const exported = await api<{
        matchingArrangements: unknown; sections: { account: { id: string } }; requestId: string;
      }>(a.context, "/privacy/export", "POST");
      assert.equal(exported.sections.account.id, fixture("member-a").userId);
      assert.deepEqual(exported.matchingArrangements, before.declarations);
      assert.ok(exported.requestId);
      console.log("PASS: HTTPS own arrangements/no-store, mounted draft controls, discard-on-reload, cross-origin/owner-injection denial and own export; no evaluator declarations saved.");
    }
    const free = await login("free");
    stage = "free discovery authorization";
    const denied = await free.context.request.get(`${base}/api/v1/discover`);
    assert.equal(denied.status(), 403);
    assert.ok(denied.headers()["cache-control"]?.includes("no-store"));
    const noSupply = await login("no-supply");
    stage = "actual no-supply availability";
    const unavailable = await api<Availability>(noSupply.context, "/availability/refresh", "POST");
    assert.equal(unavailable.ready, true);
    assert.equal(unavailable.sufficient, false);
    console.log("PASS: fresh/free account denied discovery; assessed no-supply fixture has genuinely insufficient supply.");
  } finally {
    // Revoke only the sessions created here, never all evaluator sessions.
    for (const session of sessions) {
      try {
        await session.context.request.post(`${journal.projectUrl}/auth/v1/logout?scope=local`, {
          headers: { apikey: publicKey, Authorization: `Bearer ${session.token}` },
        });
      } catch { /* No private diagnostics; browser contexts are closed below. */ }
    }
    await browser.close();
  }
}
void main().catch(() => {
  console.error(`Hosted Auth smoke stopped at: ${stage}. No private diagnostics printed.`);
  process.exitCode = 1;
});
