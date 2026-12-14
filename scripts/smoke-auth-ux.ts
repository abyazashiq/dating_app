/** UX checks: synthetic signup is intercepted, real A login only if opted in. */
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { nextInitialQuestion, nextQuestion, type AssessmentSnapshot } from "../src/modules/assessment";
import { initialFixture } from "./initial-assessment-fixture";
import { aggregateProfile } from "../src/modules/inference";
import { deriveEvidence } from "../src/modules/assessment";

let stage = "validate test destination";
async function main() {
  const base = process.env.SMOKE_BASE_URL || "http://127.0.0.1:3210";
  const destination = new URL(base);
  assert.ok(destination.origin === "https://common-ground-evaluation.vercel.app" ||
    (destination.protocol === "http:" && ["localhost", "127.0.0.1"].includes(destination.hostname)));
  assert.ok(!destination.username && !destination.password && destination.pathname === "/" && !destination.search && !destination.hash);
  const browser = await chromium.launch({ headless: true, channel: process.env.SMOKE_BROWSER_CHANNEL || undefined });
  try {
    for (const width of [320, 390, 1280]) {
      stage = `public account controls at ${width}px`;
      const context = await browser.newContext({ viewport: { width, height: 844 } });
      let signupCalls = 0;
      let signupMetadata: Record<string, unknown> | undefined;
      await context.route("**/auth/v1/signup**", async route => {
        signupCalls++;
        signupMetadata = route.request().postDataJSON().data;
        await route.fulfill({ status: 200, contentType: "application/json",
          body: JSON.stringify({ id: "00000000-0000-4000-8000-000000000001", aud: "authenticated",
            email: "synthetic@example.invalid", user_metadata: {}, created_at: new Date().toISOString() }) });
      });
      const page = await context.newPage();
      const runtimeErrors: string[] = [];
      page.on("pageerror", () => runtimeErrors.push("runtime error"));
      await page.goto(`${base}/signup`, { waitUntil: "load" });
      const password = page.getByLabel("Password", { exact: true });
      await password.fill("password123456789");
      assert.equal(await page.getByRole("meter").getAttribute("aria-valuetext"), "Easy to guess");
      await password.fill("meadow canoe violet lantern");
      assert.equal(await page.getByRole("meter").getAttribute("aria-valuetext"), "Strong");
      await page.getByRole("button", { name: "Show password", exact: true }).click();
      assert.equal(await password.getAttribute("type"), "text");
      await page.getByRole("button", { name: "Hide password", exact: true }).click();
      assert.equal(await password.getAttribute("type"), "password");
      await page.getByLabel("Repeat password", { exact: true }).fill("a different synthetic phrase");
      assert.ok(await page.getByText("Passwords do not match yet.", { exact: true }).isVisible());
      await page.getByLabel("Repeat password", { exact: true }).fill("meadow canoe violet lantern");
      assert.equal(await page.getByText("Passwords do not match yet.", { exact: true }).count(), 0);
      await page.getByLabel("Day", { exact: true }).selectOption("31");
      await page.getByLabel("Month", { exact: true }).selectOption("2");
      await page.getByLabel("Year", { exact: true }).fill("1995");
      assert.ok(await page.getByText("That date doesn’t exist. Check the day and month.", { exact: true }).isVisible());
      assert.equal(await page.locator('input[name="dob"]').inputValue(), "");
      await page.getByLabel("Day", { exact: true }).selectOption("15");
      assert.equal(await page.locator('input[name="dob"]').inputValue(), "1995-02-15");
      assert.equal(await page.getByLabel("Year", { exact: true }).getAttribute("inputmode"), "numeric");
      assert.equal(await page.locator('input[type="date"]').count(), 0);
      assert.equal(await page.locator('input[name="invite_code"]').count(), 0);
      assert.equal(await page.getByText("Invitation code", { exact: true }).count(), 0);
      assert.ok(await page.getByText("All fields in this form are required.", { exact: true }).isVisible());
      assert.equal(await page.getByLabel("Email", { exact: true }).getAttribute("required"), "");
      assert.equal(await page.getByRole("link", { name: "terms", exact: true }).getAttribute("href"), "/legal/terms");
      assert.equal(await page.getByRole("link", { name: "privacy notice", exact: true }).getAttribute("href"), "/legal/privacy");
      assert.equal(signupCalls, 0, "Draft edits must never submit to Auth");
      if (width === 390) {
        await page.getByLabel("Email", { exact: true }).fill("synthetic@example.invalid");
        for (const name of ["adult", "terms", "privacy"]) await page.locator(`input[name="${name}"]`).check();
        await page.getByRole("button", { name: "Create account", exact: true }).click();
        await page.getByText("If this address can be registered, a confirmation email will arrive. Follow its link before signing in.", { exact: true }).waitFor();
        assert.equal(signupCalls, 1);
        assert.ok(signupMetadata);
        assert.equal(Object.hasOwn(signupMetadata, "invite_code"), false);
        assert.equal(signupMetadata.adult_attestation, true);
        assert.equal(signupMetadata.dob, "1995-02-15");
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      if (width === 390) {
        await mkdir("private/screenshots", { recursive: true });
        await page.screenshot({ path: "private/screenshots/auth-signup-polish.png", fullPage: true });
      }
      await page.goto(`${base}/login`, { waitUntil: "load" });
      assert.ok(await page.getByRole("heading", { name: "Welcome back", exact: true }).isVisible());
      assert.equal(await page.getByRole("meter").count(), 0, "Do not grade existing login passwords");
      await page.getByLabel("Password", { exact: true }).fill("synthetic-login-only");
      await page.getByRole("button", { name: "Show password", exact: true }).click();
      assert.equal(await page.getByLabel("Password", { exact: true }).getAttribute("type"), "text");
      assert.deepEqual(runtimeErrors, []);
      console.log(`PASS ${width}px: account controls, no invitation field, required labels/legal links and no overflow/runtime errors; signup is intercepted, never sent to the provider.`);
      await context.close();
    }
    if (process.env.SMOKE_AUTH_ERROR_CASES === "true") {
      stage = "intercepted invalid-email and quota errors, duplicate submit and cooldown";
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      let calls = 0;
      await context.route("**/auth/v1/signup**", async route => {
        calls++;
        await route.fulfill({ status: calls === 1 ? 400 : 429, contentType: "application/json",
          headers: { "X-Supabase-Api-Version": "2024-01-01", "Access-Control-Expose-Headers": "X-Supabase-Api-Version" },
          body: JSON.stringify({ code: calls === 1 ? "email_address_invalid" : "over_email_send_rate_limit",
            msg: "Private provider diagnostic must never be echoed: hidden@example.invalid" }) });
      });
      const page = await context.newPage();
      await page.clock.install();
      await page.goto(`${base}/signup`, { waitUntil: "load" });
      await page.getByLabel("Email", { exact: true }).fill("synthetic@example.invalid");
      await page.getByLabel("Password", { exact: true }).fill("meadow canoe violet lantern");
      await page.getByLabel("Repeat password", { exact: true }).fill("meadow canoe violet lantern");
      await page.getByLabel("Day", { exact: true }).selectOption("15");
      await page.getByLabel("Month", { exact: true }).selectOption("6");
      await page.getByLabel("Year", { exact: true }).fill("1995");
      for (const name of ["adult", "terms", "privacy"]) await page.locator(`input[name="${name}"]`).check();
      await page.evaluate(() => {
        const form = document.querySelector("form")!;
        form.requestSubmit(); form.requestSubmit();
      });
      await page.getByRole("alert").filter({ hasText: "This email address was rejected." }).waitFor();
      stage = "invalid-email feedback privacy and duplicate-request assertion";
      assert.equal(calls, 1, "Simultaneous submit must send only one request");
      stage = "invalid-email preserves the typed address";
      assert.equal(await page.getByLabel("Email", { exact: true }).inputValue(), "synthetic@example.invalid");
      stage = "invalid-email feedback does not echo provider details";
      assert.equal((await page.getByRole("alert").filter({ hasText: "This email address was rejected." }).textContent())?.includes("hidden@example.invalid"), false);
      stage = "second intercepted signup request";
      await page.getByRole("button", { name: "Create account", exact: true }).click();
      stage = "email quota-specific feedback appears";
      await page.getByRole("alert").filter({ hasText: "Email sending is temporarily rate-limited." }).waitFor();
      stage = "rate-limit disabled submit and no additional network request";
      assert.equal(calls, 2);
      assert.equal(await page.getByRole("button", { name: /Retry paused/ }).isDisabled(), true);
      await page.evaluate(() => document.querySelector("form")!.requestSubmit());
      assert.equal(calls, 2, "Provider rate-limit pause must prevent another request");
      await page.clock.fastForward(61_000);
      stage = "elapsed-time cooldown ends without automatic resubmission";
      assert.equal(await page.getByRole("button", { name: "Create account", exact: true }).isEnabled(), true);
      assert.equal(calls, 2, "Ending a pause must not automatically resubmit");
      await context.close();
      console.log("PASS: mocked 400/429 show distinct safe messages, preserve input, prevent duplicate submit and pause retries without automatic resubmission or raw diagnostics.");
    }
    if (process.env.SMOKE_AUTHENTICATED_UX === "true") {
      stage = "unchanged real member login and read-only profile labels";
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
      const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
      const journal = JSON.parse(await readFile("private/evaluation.credentials.json", "utf8")) as {
        projectUrl: string; fixtures: Array<{ key: string; email: string; password: string; userId: string }>;
      };
      assert.equal(journal.projectUrl, url);
      const fixture = journal.fixtures.find(f => f.key === "member-a")!;
      assert.ok(fixture);
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      let token = "";
      try {
        await page.goto(`${base}/login`, { waitUntil: "load" });
        await page.getByLabel("Email", { exact: true }).fill(fixture.email);
        await page.getByLabel("Password", { exact: true }).fill(fixture.password);
        const authenticated = page.waitForResponse(r => r.url().startsWith(`${url}/auth/v1/token`) && r.request().method() === "POST");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        const response = await authenticated;
        assert.equal(response.status(), 200);
        const auth = await response.json() as { user: { id: string }; access_token: string };
        assert.equal(auth.user.id, fixture.userId); token = auth.access_token;
        await page.waitForURL(u => u.pathname !== "/login");
        stage = "streamed read-only profile becomes ready";
        await page.goto(`${base}/profile`, { waitUntil: "load" });
        await page.locator('input[name="display_name"]').waitFor();
        assert.ok(await page.getByText("A little about you", { exact: false }).count());
        assert.equal(await page.locator('textarea[name="bio"]').getAttribute("required"), null);
        assert.equal(await page.locator('input[name="display_name"]').getAttribute("required"), "");
        assert.ok(await page.getByText("Leave this blank if you prefer.", { exact: false }).isVisible());
        stage = "profile age sliders and responsive selection buttons; no profile save";
        for (const width of [320, 390, 1280]) {
          await page.setViewportSize({ width, height: 844 });
          const minimum = page.locator('input[name="min_age"]');
          const maximum = page.locator('input[name="max_age"]');
          assert.equal(await minimum.getAttribute("type"), "range");
          assert.equal(await maximum.getAttribute("type"), "range");
          await minimum.focus(); await page.keyboard.press("Home");
          assert.equal(await minimum.inputValue(), "18");
          await page.keyboard.press("ArrowRight");
          assert.equal(await minimum.inputValue(), "19");
          await maximum.focus(); await page.keyboard.press("Home");
          assert.equal(await maximum.inputValue(), "18");
          assert.equal(await minimum.inputValue(), "18", "Crossing maximum adjusts minimum");
          await minimum.focus(); await page.keyboard.press("End");
          assert.equal(await minimum.inputValue(), "120");
          assert.equal(await maximum.inputValue(), "120", "Crossing minimum adjusts maximum");
          const formValues = await page.locator('input[name="min_age"]').evaluate(input => {
            const data = new FormData((input as HTMLInputElement).form!);
            return [data.get("min_age"), data.get("max_age")];
          });
          assert.deepEqual(formValues, ["120", "120"]);
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          assert.ok(await page.getByRole("button", { name: "Save profile and preferences" }).isVisible());
        }
        console.log("PASS: 320/390/1280 profile sliders, keyboard/boundary/crossing/form values and no horizontal overflow; no profile save.");
        if (process.env.SMOKE_ASSESSMENT_UX === "true") {
          stage = "actual owner-only batched assessment RPC and anonymous denial";
          const rpc = await context.request.post(`${url}/rest/v1/rpc/read_own_assessment_snapshot`, {
            headers: { apikey: publicKey, Authorization: `Bearer ${token}` }, data: {},
          });
          assert.equal(rpc.status(), 200);
          const rpcSnapshot = await rpc.json();
          assert.equal(rpcSnapshot.userId, fixture.userId);
          assert.equal(rpcSnapshot.refinementUnlocked, true, "Existing activated fixture retains refinement access");
          assert.ok(Array.isArray(rpcSnapshot.states) && Array.isArray(rpcSnapshot.evidence));
          const anonymous = await context.request.post(`${url}/rest/v1/rpc/read_own_assessment_snapshot`, {
            headers: { apikey: publicKey }, data: {},
          });
          assert.ok([401, 403].includes(anonymous.status()));
          console.log("PASS: actual owner JWT reads the batched assessment snapshot; anonymous RPC denied; no mutations.");
          stage = "real read-only assessment response and private cache headers";
          const timings: number[] = [];
          for (let sample = 0; sample < 3; sample++) {
            const started = performance.now();
            const realStory = await context.request.get(`${base}/api/v1/assessment`);
            assert.equal(realStory.status(), 200);
            assert.match(realStory.headers()["cache-control"] ?? "", /no-store/);
            const realResult = await realStory.json();
            assert.equal(realResult.ok, true);
            assert.ok(Number.isInteger(realResult.data.revision));
            assert.ok(Array.isArray(realResult.data.states));
            assert.equal(realResult.data.initial.total, 40);
            assert.equal(realResult.data.initial.areas.length, 8);
            assert.equal(realResult.data.refinementUnlocked, true);
            assert.equal(realResult.data.evidence, undefined, "Evidence must stay off the app transport");
            timings.push(Math.round(performance.now() - started));
          }
          console.log(`PASS: actual read-only authenticated assessment GET, private no-store; ${timings.join("/")}ms observed from this runner (not an answer-save benchmark).`);
          stage = "assessment confirmed-save, error retry and no duplicate writes";
          let snapshot: AssessmentSnapshot = { revision: 0, responses: [], corrections: [], consentPurposes: [] };
          const first = nextInitialQuestion(snapshot)!;
          let refinementUnlocked = false;
          let reads = 0;
          const commands: Record<string, unknown>[] = [];
          let finishSave!: () => void;
          const saving = new Promise<void>(resolve => { finishSave = resolve; });
          await context.route("**/api/v1/assessment", async route => {
            if (route.request().method() === "GET") reads++;
            else {
              const command = route.request().postDataJSON();
              commands.push(command);
              if (commands.length === 1) {
                await route.fulfill({ status: 503, contentType: "application/json",
                  body: JSON.stringify({ ok: false, error: { message: "Synthetic save interruption. Retry the same change." } }) });
                return;
              }
              snapshot = { ...snapshot, revision: 1, responses: [{
                id: crypto.randomUUID(), questionId: first.id, questionVersion: first.version,
                optionId: command.optionId, status: "answered", active: true,
                presentedOrder: first.options.map(option => option.id), createdAt: new Date().toISOString(),
              }] };
              await saving;
            }
            await route.fulfill({ status: 200, contentType: "application/json",
              headers: { "Cache-Control": "private, no-store" },
              body: JSON.stringify({ ok: true, data: { ...snapshot, states: aggregateProfile(deriveEvidence(snapshot), [], snapshot.revision, "2026-12-14T00:00:00Z"),
                reflections: [], readiness: { ready: true, missingEssentials: [], coverage: [] }, refinementUnlocked, profileVersion: snapshot.revision } }) });
          });
          await page.goto(`${base}/assessment`, { waitUntil: "load" });
          await page.getByRole("heading", { name: first.prompt, exact: true }).waitFor();
          const progress = page.getByRole("progressbar", { name: "Initial assessment progress", exact: true });
          assert.equal(await progress.getAttribute("aria-valuenow"), "0");
          assert.equal(await progress.getAttribute("aria-valuemax"), "40");
          assert.equal(await page.getByRole("heading", { name: "Your recap", exact: true }).count(), 0);
          assert.equal(await page.getByText("Your stated answer is private. It is not a personality label. You can change it later.", { exact: true }).count(), 0);
          await page.getByRole("group", { name: "Choose an answer" }).getByRole("button").first().evaluate(button => {
            (button as HTMLButtonElement).click(); (button as HTMLButtonElement).click();
          });
          await page.getByRole("alert").filter({ hasText: "Synthetic save interruption." }).waitFor();
          assert.equal(commands.length, 1);
          assert.equal(await progress.getAttribute("aria-valuenow"), "0", "Failed save must not advance progress");
          assert.ok(await page.getByRole("heading", { name: first.prompt, exact: true }).isVisible(), "Unconfirmed answer must not advance");
          await page.getByRole("button", { name: "Retry same change" }).click();
          await page.getByRole("region", { name: "Your assessment progress" }).getByRole("status").filter({ hasText: "Saving your choice…" }).waitFor();
          assert.equal(await progress.getAttribute("aria-valuenow"), "0", "Saving activity must not fabricate completion");
          finishSave();
          await page.getByRole("heading", { name: nextInitialQuestion(snapshot)!.prompt, exact: true }).waitFor();
          assert.equal(commands.length, 2);
          assert.deepEqual(commands[0], commands[1], "Retry preserves the original revision, answer and idempotency key");
          assert.equal(await progress.getAttribute("aria-valuenow"), "1", "Only the confirmed snapshot advances progress");
          assert.equal(reads, 1, "Next question must use returned snapshot, not refetch content");
          for (const width of [320, 390, 1280]) {
            await page.setViewportSize({ width, height: 844 });
            assert.ok(await progress.isVisible());
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          }
          await page.reload({ waitUntil: "load" });
          await page.getByRole("heading", { name: nextInitialQuestion(snapshot)!.prompt, exact: true }).waitFor();
          assert.equal(await progress.getAttribute("aria-valuenow"), "1", "Reload restores saved progress");
          await page.setViewportSize({ width: 390, height: 844 });
          await page.evaluate(() => window.scrollTo(0, 500));
          assert.ok(Math.abs((await page.getByRole("region", { name: "Your assessment progress" }).boundingBox())!.y) <= 1, "Progress remains at the top while scrolling");
          await mkdir("private/screenshots", { recursive: true });
          await page.screenshot({ path: "private/screenshots/assessment-progress.png" });
          console.log("PASS: top progress 0→0 on failure/in-flight→1 only after confirmation; restores on reload, sticky/mobile widths, no duplicate counting.");
          stage = "deferred recap, forty-answer milestone and paid optional refinement";
          const complete = initialFixture();
          snapshot = { ...complete, responses: complete.responses.slice(0, -1) };
          await page.goto(`${base}/reflection`, { waitUntil: "load" });
          await page.getByRole("heading", { name: "Your recap comes next", exact: true }).waitFor();
          assert.equal(await page.getByRole("heading", { name: "Your starting matching profile", exact: true }).count(), 0);
          snapshot = complete;
          await page.goto(`${base}/assessment`, { waitUntil: "load" });
          await page.getByRole("heading", { name: "Your recap", exact: true }).waitFor();
          assert.equal(await progress.getAttribute("aria-valuenow"), "40");
          assert.ok(await page.getByRole("link", { name: "Check availability & activate membership", exact: true }).isVisible());
          assert.equal(await page.getByRole("button", { name: "Add optional answers", exact: true }).count(), 0);
          assert.equal(await page.getByRole("group", { name: "Choose an answer" }).count(), 0);
          refinementUnlocked = true;
          await page.reload({ waitUntil: "load" });
          await page.getByRole("button", { name: "Add optional answers", exact: true }).click();
          await page.getByRole("heading", { name: nextQuestion(snapshot)!.prompt, exact: true }).waitFor();
          assert.equal(await progress.getAttribute("aria-valuenow"), "40", "Paid depth must not inflate initial progress");
          await page.getByRole("button", { name: "Finish for now & review updated recap", exact: true }).click();
          await page.getByRole("heading", { name: "Your recap", exact: true }).waitFor();
          console.log("PASS: 39 answers defer recap; 40 show recap/payment next step; unpaid depth hidden; paid optional questions and return-to-recap work. Intercepted only.");
          await context.unroute("**/api/v1/assessment");
          console.log("PASS: intercepted assessment initial load, duplicate prevention, failed-save stays put, same-command retry and confirmed next question without refetch; no real answers changed.");
        }
        stage = "checkout presentation with isolated mocked order, no payment/provider mutation";
        const order = { id: "00000000-0000-4000-8000-000000000001", amount_paise: 59900,
          credits: 5, status: "pending", simulated: true, plan_id: "groundwork-v1" };
        // Presentation-only mocks; real payment behavior was checked separately.
        await context.route("**/api/v1/checkout/**", async route => {
          if (route.request().method() === "POST") order.status = "succeeded";
          await route.fulfill({ status: 200, contentType: "application/json",
            body: JSON.stringify({ ok: true, data: order }), headers: { "Cache-Control": "private, no-store" } });
        });
        await page.goto(`${base}/checkout/${order.id}`, { waitUntil: "load" });
        await page.getByRole("button", { name: "Activate membership", exact: true }).waitFor();
        assert.equal(await page.getByRole("heading", { name: "Checkout", exact: true }).count(), 1);
        assert.ok(await page.getByText("No money is charged. No payment details are needed.", { exact: true }).isVisible());
        await page.getByRole("button", { name: "Activate membership", exact: true }).click();
        await page.getByText("Your membership activation is recorded. Your introduction credits have been added.", { exact: true }).waitFor();
        console.log("PASS: real member login unchanged; required/optional profile labels; mocked checkout presentation/activation/receipt only, no actual order/payment/profile save.");
      } finally {
        if (token) await context.request.post(`${url}/auth/v1/logout?scope=local`, {
          headers: { apikey: publicKey, Authorization: `Bearer ${token}` },
        });
        await context.close();
      }
    }
  } finally { await browser.close(); }
}
void main().catch(error => {
  const kind = error instanceof Error && ["AssertionError", "TimeoutError", "TypeError"].includes(error.name) ? error.name : "Error";
  console.error(`Auth UX smoke stopped at: ${stage} (${kind}). No private diagnostics printed.`);
  process.exitCode = 1;
});
