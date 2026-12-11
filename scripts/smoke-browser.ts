/** Minimal public browser smoke. Authenticated two-person journey still requires Supabase. */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";

async function main() {
  const base = process.env.SMOKE_BASE_URL || "http://localhost:3000";
  const browser = await chromium.launch({
    channel: process.env.SMOKE_BROWSER_CHANNEL || undefined, headless: true, timeout: 30000,
  });
  try {
    await mkdir("private/screenshots", { recursive: true });
    for (const [name, width, height, colorScheme] of [
      ["mobile", 390, 844, "light"], ["desktop", 1440, 1000, "light"], ["small-dark", 320, 740, "dark"],
    ] as const) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", colorScheme });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      const response = await page.goto(base, { waitUntil: "load" });
      assert.equal(response?.status(), 200);
      assert.ok(await page.locator("h1").isVisible());
      assert.ok(await page.getByText(/fictional/i).count());
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, `${name}: horizontal overflow`);
      await page.keyboard.press("Tab");
      assert.notEqual(await page.evaluate(() => document.activeElement?.tagName), "BODY");
      await page.screenshot({ path: `private/screenshots/${name}.png`, fullPage: true });
      const manifest = await (await context.request.get(`${base}/manifest.webmanifest`)).json();
      assert.equal(manifest.display, "standalone");
      assert.ok(manifest.icons.some((icon: { sizes: string }) => icon.sizes === "512x512"));
      for (const route of ["/login", "/signup", "/faq", "/legal/privacy", "/legal/terms", "/safety"]) {
        const result = await page.goto(`${base}${route}`, { waitUntil: "load" });
        assert.equal(result?.status(), 200, route);
        assert.ok(await page.locator("h1").isVisible(), `${route}: heading`);
      }
      assert.deepEqual(errors, [], `${name}: browser runtime errors`);
      await page.waitForFunction(() => "serviceWorker" in navigator && Boolean(navigator.serviceWorker.controller), undefined, { timeout: 15000 });
      await page.evaluate(async () => { await navigator.serviceWorker.ready; });
      const cacheUrls = await page.evaluate(async () => {
        const names = await caches.keys();
        return (await Promise.all(names.map(async name => (await (await caches.open(name)).keys()).map(r => new URL(r.url).pathname)))).flat();
      });
      assert.ok(cacheUrls.every(path => ["/offline.html", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-512.png"].includes(path)), "Only public allowlisted assets may be cached");
      assert.ok(cacheUrls.includes("/offline.html"), "The worker must actually install its public offline fallback");
      for (const route of ["/discover", "/profile-preview", "/connections/interests", "/privacy/requests", "/research/consent"]) {
        const privateResponse = await context.request.get(`${base}/api/v1${route}`);
        assert.ok([401, 503].includes(privateResponse.status()), `Anonymous clients must not receive ${route}`);
        assert.ok(privateResponse.headers()["cache-control"]?.includes("no-store"), `${route}: private response must be no-store`);
      }
      await context.setOffline(true);
      const offline = await page.goto(`${base}/profile/preview`, { waitUntil: "load" });
      assert.ok(offline?.fromServiceWorker(), `${name}: offline fallback must come from the active worker`);
      assert.equal(await page.locator("h1").textContent(), "A moment to reconnect.", `${name}: private offline navigation must show neutral fallback`);
      assert.ok(await page.getByText("Personal answers cannot be submitted offline.").isVisible());
      const cacheAfterOffline = await page.evaluate(async () =>
        (await Promise.all((await caches.keys()).map(async name =>
          (await (await caches.open(name)).keys()).map(request => new URL(request.url).pathname)))).flat());
      assert.deepEqual(cacheAfterOffline.sort(), cacheUrls.sort(), `${name}: private navigation must not add runtime cache entries`);
      await context.setOffline(false);
      console.log(`PASS ${name}: public routes, no overflow/runtime errors, keyboard focus, manifest, allowlisted SW cache, neutral offline private navigation and anonymous API denial`);
      await context.close();
    }
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
