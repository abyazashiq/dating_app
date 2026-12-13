/** Actual HTTPS lifecycle/moderation/recovery checks; credentials stay private. */
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { chromium, type BrowserContext } from "playwright";
import type { Database } from "../src/core/database.generated";
import type { Recommendation, Availability } from "../src/modules/matching/types";
import type { GameSnapshot } from "../src/modules/games/types";
import type { ConnectionDetail } from "../src/modules/connections/types";
import type { Balance, Order } from "../src/modules/membership/types";
import { fixtureUuid } from "./seed-assessment";
import { config, load, save, clientOptions, type FlowFixture } from "./hosted-flow-fixtures";

let stage = "safe configuration and prepared-journal validation";
async function main() {
  const settings = config(), journal = await load();
  assert.equal(journal.prepared, true);
  const admin = createClient<Database>(settings.url, settings.secret, clientOptions);
  const browser = await chromium.launch({ headless: true, channel: process.env.SMOKE_BROWSER_CHANNEL || undefined });
  const sessions: Array<{ fixture: FlowFixture; context: BrowserContext; token: string }> = [];
  const key = (name: string) => fixtureUuid(`${journal.runId}:${name}`);
  async function phase(name: string, work: () => Promise<void>) {
    if (journal.completed.includes(name)) return;
    stage = name;
    await work();
    journal.completed.push(name);
    await save(journal);
    console.log(`PASS: ${name}.`);
  }
  async function value(name: string, create: () => Promise<string>): Promise<string> {
    if (journal.values[name]) return journal.values[name];
    const result = await create();
    journal.values[name] = result;
    await save(journal);
    return result;
  }
  async function api<T>(context: BrowserContext, path: string, method = "GET", data?: unknown): Promise<T> {
    const response = await context.request.fetch(`${settings.base}/api/v1${path}`, {
      method, headers: { Origin: settings.base }, ...(data === undefined ? {} : { data }),
    });
    assert.ok(response.headers()["cache-control"]?.includes("no-store"));
    if (response.status() !== 200) {
      const body = await response.json() as { error?: { code?: string } };
      const code = body.error?.code;
      console.error(`Live-flow API status: HTTP ${response.status()}, code ${code && /^[A-Z_]+$/.test(code) ? code : "UNAVAILABLE"}.`);
    }
    assert.equal(response.status(), 200);
    const body = await response.json() as { ok: boolean; data: T };
    assert.equal(body.ok, true);
    return body.data;
  }
  async function denied(context: BrowserContext, path: string, method = "GET", data?: unknown, statuses = [401, 403, 404, 409]) {
    const result = await context.request.fetch(`${settings.base}/api/v1${path}`, {
      method, headers: { Origin: settings.base }, ...(data === undefined ? {} : { data }),
    });
    assert.ok(statuses.includes(result.status()));
    assert.ok(result.headers()["cache-control"]?.includes("no-store"));
  }
  async function login(alias: FlowFixture["alias"]) {
    const existing = sessions.find(s => s.fixture.alias === alias);
    if (existing) return existing;
    const fixture = journal.fixtures.find(f => f.alias === alias)!;
    assert.equal(fixture.created, true);
    assert.equal(fixture.deleted, false);
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(`${settings.base}/login`, { waitUntil: "load" });
    await page.getByLabel("Email", { exact: true }).fill(fixture.email);
    await page.getByLabel("Password", { exact: true }).fill(fixture.password);
    const authenticated = page.waitForResponse(r => r.url().startsWith(`${settings.url}/auth/v1/token`) && r.request().method() === "POST");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    const response = await authenticated;
    assert.equal(response.status(), 200);
    const auth = await response.json() as { access_token: string; user: { id: string } };
    assert.equal(auth.user.id, fixture.id);
    const session = { fixture, context, token: auth.access_token };
    sessions.push(session);
    await page.waitForURL(u => u.pathname !== "/login");
    return session;
  }
  const restHeaders = (token: string) => ({ apikey: settings.publishable, Authorization: `Bearer ${token}` });
  try {
    const group = process.env.SMOKE_FLOW_GROUP || "lifecycle";
    assert.ok(["lifecycle", "moderation", "retry", "cleanup"].includes(group));
    if (group === "retry") {
      const member = await login("first"), moderator = await login("moderator"), operator = await login("admin");
      const subject = journal.fixtures.find(f => f.alias === "retry")!;
      await phase("retry fixture and controlled interrupted-worker checkpoint", async () => {
        assert.equal(subject.created, true); assert.equal(subject.deleted, false);
        const checked = await admin.auth.admin.getUserById(subject.id);
        assert.equal(checked.data.user?.app_metadata.provider_flow_run, journal.runId);
        const intentId = await value("retry-intent", async () => {
          const id = key("retry-intent");
          const started = await admin.rpc("begin_profile_media_upload", {
            p_id: id, p_owner_id: subject.id, p_path: `${subject.id}/${key("retry-path")}.jpg`,
          });
          assert.equal(started.error, null);
          return id;
        });
        assert.ok(intentId);
        // Simulate a worker interrupted after hiding the subject, before cleanup.
        // No Storage request exists and no fictional provider failure is asserted.
        const requestId = await value("retry-request", async () => {
          const begun = await admin.rpc("trust_begin_deletion", { p_subject: subject.id });
          assert.equal(begun.error, null); assert.equal(typeof begun.data, "string");
          return begun.data as string;
        });
        const notReady = await admin.rpc("trust_media_intents_ready", { p_request: requestId });
        assert.equal(notReady.error, null); assert.equal(notReady.data, false);
        const absent = await admin.from("privacy_cleanup_receipts").select("scope").eq("request_id", requestId).eq("scope", "storage");
        assert.equal(absent.error, null); assert.deepEqual(absent.data, []);
      });
      await phase("member and moderator denied admin deletion retry", async () => {
        for (const actor of [member, moderator]) await denied(actor.context, "/admin/privacy/retry", "POST", {
          requestId: journal.values["retry-request"],
        }, [403]);
      });
      await phase("acknowledged interrupted upload and actual HTTPS admin recovery", async () => {
        // This script is the only worker for this intent and never issued a
        // Storage write. Acknowledging no-more-writes is therefore truthful.
        const acknowledged = await admin.rpc("ack_profile_media_upload", {
          p_id: journal.values["retry-intent"], p_state: "cleaned",
        });
        assert.equal(acknowledged.error, null); assert.equal(acknowledged.data, true);
        const result = await api<{ status: string }>(operator.context, "/admin/privacy/retry", "POST", {
          requestId: journal.values["retry-request"],
        });
        assert.equal(result.status, "completed");
        const auth = await admin.auth.admin.getUserById(subject.id);
        assert.equal(auth.error?.code, "user_not_found");
        subject.deleted = true;
        await save(journal);
        const receipt = await admin.from("privacy_requests").select("status,auth_deleted_at,cleanup_verified_at")
          .eq("id", journal.values["retry-request"]).single();
        assert.equal(receipt.error, null); assert.equal(receipt.data?.status, "completed");
        assert.ok(receipt.data?.auth_deleted_at); assert.ok(receipt.data?.cleanup_verified_at);
        const audit = await admin.from("audit_events").select("id").eq("actor_id", operator.fixture.id)
          .eq("entity_id", journal.values["retry-request"]).eq("action", "privacy.deletion_retry");
        assert.equal(audit.error, null); assert.ok(audit.data?.length);
        // Completed jobs are safe to retry without resurrecting/re-erasing data.
        const repeated = await api<{ status: string }>(operator.context, "/admin/privacy/retry", "POST", {
          requestId: journal.values["retry-request"],
        });
        assert.equal(repeated.status, "completed");
      });
      return;
    }
    if (group === "cleanup") {
      for (const fixture of journal.fixtures) {
        if (fixture.deleted) continue;
        await phase(`erase only new disposable ${fixture.alias}`, async () => {
          const session = await login(fixture.alias);
          const result = await api<{ status: string }>(session.context, "/privacy/deletion", "POST", {
            password: fixture.password, confirmation: "DELETE MY ACCOUNT",
          });
          assert.equal(result.status, "completed");
          const auth = await admin.auth.admin.getUserById(fixture.id);
          assert.equal(auth.error?.code, "user_not_found");
          fixture.deleted = true;
          await save(journal);
        });
      }
      return;
    }
    const first = await login("first"), second = await login("second");
    if (group === "moderation") {
      assert.ok(journal.values.connection);
      const moderator = await login("moderator");
      await phase("live report filing and member moderation denial", async () => {
        const reportId = await value("report", async () => {
          const report = await api<{ id: string }>(first.context, "/reports", "POST", {
            targetId: second.fixture.id, category: "other", notes: "Fictional disposable moderation smoke; no real allegation.",
            evidence: "", evidenceNoticeAccepted: true,
          });
          return report.id;
        });
        assert.ok(reportId);
        await denied(first.context, "/admin/reports", "GET", undefined, [403]);
        await denied(first.context, `/admin/reports/${reportId}/action`, "POST", {
          action: "suspend", version: 1, reason: "Unauthorized disposable test must not succeed.",
        }, [403]);
      });
      await phase("moderator audit and synchronous suspended access enforcement", async () => {
        const reportId = journal.values.report;
        const queue = await api<Array<{ id: string; version: number }>>(moderator.context, "/admin/reports");
        const report = queue.find(r => r.id === reportId);
        assert.ok(report);
        const actions = await admin.from("moderation_actions").select("id").eq("report_id", reportId).eq("action", "suspend");
        assert.equal(actions.error, null);
        if (!actions.data?.length) {
          const result = await api<{ status: string }>(moderator.context, `/admin/reports/${reportId}/action`, "POST", {
            action: "suspend", version: report.version, reason: "Controlled fictional moderation smoke, not a real allegation.",
          });
          assert.equal(result.status, "resolved");
        }
        const account = await admin.from("accounts").select("status,discovery_state").eq("id", second.fixture.id).single();
        assert.equal(account.data?.status, "suspended");
        const audit = await admin.from("audit_events").select("id").eq("actor_id", moderator.fixture.id)
          .eq("entity_id", reportId).eq("action", "moderation.suspend");
        assert.equal(audit.error, null); assert.equal(audit.data?.length, 1);
        const connection = await admin.from("connections").select("state").eq("id", journal.values.connection).single();
        assert.ok(["closed", "blocked"].includes(connection.data?.state ?? ""));
        await denied(second.context, "/discover", "GET", undefined, [403]);
        await denied(first.context, `/connections/${journal.values.connection}/messages`, "POST", {
          clientMessageId: key("closed-message"), body: "This fictional message must not be accepted after suspension.",
        });
        await denied(second.context, `/games/${journal.values["game-mind"]}`, "GET", undefined, [403]);
        // Rights access must remain despite denial of the dating network.
        const exported = await api<{ sections: { account: { id: string } } }>(second.context, "/privacy/export", "POST", {});
        assert.equal(exported.sections.account.id, second.fixture.id);
      });
      return;
    }
    for (const session of [first, second]) {
      await phase(`actual demo checkout and duplicate payment for ${session.fixture.alias}`, async () => {
        const available = await api<Availability>(session.context, "/availability/refresh", "POST", {});
        assert.equal(available.ready, true); assert.equal(available.sufficient, true);
        const orderId = await value(`order-${session.fixture.alias}`, async () => {
          const order = await api<Order>(session.context, "/checkout/orders", "POST", {
            planId: "groundwork-v1", requestKey: key(`order-${session.fixture.alias}`),
          });
          assert.equal(order.simulated, true);
          return order.id;
        });
        const paymentKey = key(`pay-${session.fixture.alias}`);
        const paid = await Promise.all([0, 1].map(() => api<{ simulated: boolean }>(session.context,
          `/checkout/${orderId}/pay`, "POST", { requestKey: paymentKey })));
        assert.ok(paid.every(p => p.simulated));
        const memberships = await admin.from("memberships").select("id,credits_granted").eq("user_id", session.fixture.id).eq("order_id", orderId);
        assert.equal(memberships.error, null); assert.equal(memberships.data?.length, 1);
        const grants = await admin.from("credit_entries").select("available_delta").eq("user_id", session.fixture.id).eq("kind", "grant");
        assert.equal(grants.error, null); assert.equal(grants.data?.length, 1);
        assert.equal(grants.data?.[0].available_delta, memberships.data?.[0].credits_granted);
        const balance = await api<Balance>(session.context, "/membership/me");
        assert.equal(balance.reserved, 0); assert.equal(balance.consumed, 0);
      });
    }
    await phase("mutual live discovery and concurrent interests reserve once", async () => {
      const cardsA = await api<Recommendation[]>(first.context, "/discover/refresh", "POST", {});
      const cardsB = await api<Recommendation[]>(second.context, "/discover/refresh", "POST", {});
      const a = cardsA.find(c => c.display_name === second.fixture.displayName);
      const b = cardsB.find(c => c.display_name === first.fixture.displayName);
      assert.ok(a); assert.ok(b);
      const interested = await Promise.all([
        api<{ connectionId: string | null }>(first.context, `/discover/${a.id}/interest`, "POST", {}),
        api<{ connectionId: string | null }>(second.context, `/discover/${b.id}/interest`, "POST", {}),
      ]);
      const connectionId = interested.find(r => r.connectionId)?.connectionId;
      assert.ok(connectionId);
      journal.values.connection = connectionId; await save(journal);
      const rows = await admin.from("connections").select("id").eq("user_low", [first.fixture.id, second.fixture.id].sort()[0])
        .eq("user_high", [first.fixture.id, second.fixture.id].sort()[1]);
      assert.equal(rows.error, null); assert.equal(rows.data?.length, 1);
      for (const session of [first, second]) {
        const balance = await api<Balance>(session.context, "/membership/me");
        assert.equal(balance.reserved, 1); assert.equal(balance.consumed, 0);
      }
    });
    const connection = journal.values.connection;
    const spectator = await login("moderator");
    await phase("outsider denied private connection messages and game access", async () => {
      await denied(spectator.context, `/connections/${connection}`);
      await denied(spectator.context, `/connections/${connection}/messages`);
    });
    for (const mechanic of ["mind", "adventure", "story", "perspectives", "life", "new"] as const) {
      await phase(`live ${mechanic} independent answers reveal and activity behavior`, async () => {
        const id = await value(`game-${mechanic}`, async () => {
          const game = await api<GameSnapshot>(first.context, `/connections/${connection}/activities`, "POST", {
            mechanic, requestId: key(`game-${mechanic}`), deeperConsent: mechanic === "life",
          });
          return game.id;
        });
        const snapshot = (context: BrowserContext) => api<GameSnapshot>(context, `/games/${id}`);
        async function action(context: BrowserContext, actionName: string, payload: Record<string, unknown> = {}, roundId?: string) {
          stage = `live ${mechanic}: ${actionName} snapshot`;
          const game = await snapshot(context);
          stage = `live ${mechanic}: ${actionName} mutation`;
          return api<GameSnapshot>(context, `/games/${id}/${roundId ? `rounds/${roundId}/` : ""}${actionName}`, "POST", {
            version: game.state_version, requestId: key(`${mechanic}-${game.current_round}-${actionName}-${context === first.context ? "first" : "second"}`), ...payload,
          });
        }
        let game = await snapshot(second.context);
        if (game.stage === "invited") game = await action(second.context, "join", { deeperConsent: mechanic === "life" });
        assert.equal(game.stage, "active");
        assert.equal(game.rounds.length, 3);
        await denied(spectator.context, `/games/${id}`);
        const roundsToPlay = mechanic === "mind" ? 3 : 1;
        for (let round = game.current_round; round <= roundsToPlay; round++) {
          game = await snapshot(first.context);
          const current = game.rounds.find(r => r.ordinal === game.current_round)!;
          if (current.state === "open") {
            if (!current.answers.some(a => a.user_id === first.fixture.id)) await action(first.context, "answer", {
              choice: 0, ...(mechanic === "mind" ? { prediction: 1 } : {}),
            }, current.id);
            const hidden = await snapshot(second.context);
            assert.equal(hidden.rounds.find(r => r.id === current.id)?.answers.length, 0);
            const direct = await second.context.request.get(
              `${settings.url}/rest/v1/game_answers?select=user_id,choice&round_id=eq.${current.id}&user_id=eq.${first.fixture.id}`,
              { headers: restHeaders(second.token) });
            assert.equal(direct.status(), 200); assert.deepEqual(await direct.json(), []);
            await action(second.context, "answer", { choice: 1 }, current.id);
          }
          game = await snapshot(first.context);
          const revealed = game.rounds.find(r => r.id === current.id)!;
          assert.equal(revealed.state, "revealed"); assert.equal(revealed.answers.length, 2);
          if (round === 1 && !revealed.reflections.some(r => r.user_id === first.fixture.id)) {
            await action(first.context, "reflect", { kind: "why", body: "Fictional smoke: I chose this to make room for both perspectives." });
          }
          if (mechanic === "adventure" && !revealed.arrangement) {
            await action(first.context, "arrange", { body: "Fictional plan: choose a short shared walk with an easy opt-out." });
            await action(second.context, "agree");
          }
          if (mechanic === "perspectives") await action(second.context, "perspective", { choice: 2 });
          if (mechanic === "mind") {
            await action(first.context, "advance");
            await action(second.context, "advance");
          }
        }
        stage = `live ${mechanic}: final saved snapshot`;
        game = await snapshot(first.context);
        if (mechanic === "mind") assert.equal(game.stage, "completed");
        else await action(first.context, "close");
      });
    }
    await phase("persisted reciprocal chat duplicate-send and browser reload", async () => {
      for (const session of [first, second]) {
        const body = `Fictional ${session.fixture.alias} message for disposable lifecycle verification.`;
        const clientMessageId = key(`message-${session.fixture.alias}`);
        const initial = await api<{ id: string }>(session.context, `/connections/${connection}/messages`, "POST", { body, clientMessageId });
        const duplicate = await api<{ id: string }>(session.context, `/connections/${connection}/messages`, "POST", { body, clientMessageId });
        assert.equal(initial.id, duplicate.id);
      }
      const messages = await api<Array<{ body: string }>>(first.context, `/connections/${connection}/messages`);
      assert.equal(messages.length, 2);
      const page = await first.context.newPage();
      await page.goto(`${settings.base}/connections/${connection}`, { waitUntil: "load" });
      await page.getByText("Fictional second message for disposable lifecycle verification.", { exact: true }).waitFor();
      await page.reload({ waitUntil: "load" });
      await page.getByText("Fictional second message for disposable lifecycle verification.", { exact: true }).waitFor();
    });
    await phase("bilateral qualification consumes exactly once", async () => {
      const before = await api<ConnectionDetail>(first.context, `/connections/${connection}`);
      assert.equal(before.reciprocalParticipation, true);
      await api(first.context, `/connections/${connection}/qualify`, "POST", { confirmed: true });
      const qualified = await api<ConnectionDetail>(second.context, `/connections/${connection}/qualify`, "POST", { confirmed: true });
      assert.equal(qualified.state, "qualified");
      await api(first.context, `/connections/${connection}/qualify`, "POST", { confirmed: true });
      for (const session of [first, second]) {
        const balance = await api<Balance>(session.context, "/membership/me");
        assert.equal(balance.reserved, 0); assert.equal(balance.consumed, 1);
        const consumed = await admin.from("credit_entries").select("id").eq("user_id", session.fixture.id).eq("kind", "consume");
        assert.equal(consumed.error, null); assert.equal(consumed.data?.length, 1);
      }
    });
  } finally {
    for (const session of sessions) {
      try { await session.context.request.post(`${settings.url}/auth/v1/logout?scope=local`, { headers: restHeaders(session.token) }); }
      catch { /* No private diagnostics, and never revoke unrelated sessions. */ }
    }
    await browser.close();
  }
}
void main().catch(error => {
  const kind = error instanceof Error && ["AssertionError", "TimeoutError", "TypeError"].includes(error.name)
    ? error.name : "Error";
  console.error(`Live-flow smoke stopped at: ${stage} (${kind}). Preserved checkpoints; no reset, regrant or private diagnostics.`);
  process.exitCode = 1;
});
