/** One-shot actual Auth signup/verification hook probe; no mailbox delivery claim. */
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { open, writeFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright";
import type { Database } from "../src/core/database.generated";

let stage = "explicit confirmation";
async function main() {
  assert.equal(process.env.SMOKE_PUBLIC_SIGNUP_CONFIRM, "new-fictional-signup-only");
  const base = process.env.SMOKE_BASE_URL!;
  assert.equal(base, "https://common-ground-evaluation.vercel.app");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  assert.equal(new URL(url).origin, "https://zmiblgenvquuyvowkruc.supabase.co");
  const key = process.env.SUPABASE_SECRET_KEY!, publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  assert.ok(key.startsWith("sb_secret_") && publicKey.startsWith("sb_publishable_"));
  const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
  const admin = createClient<Database>(url, key, options);
  const publicClient = createClient<Database>(url, publicKey, options);
  const journal = { runId: randomUUID(), email: `cg-signup-${randomUUID()}@example.invalid`,
    password: `Cg9!${randomBytes(30).toString("base64url")}`, id: "", complete: false };
  const path = "private/public-signup.credentials.json";
  const file = await open(path, "wx", 0o600);
  try { await file.writeFile(JSON.stringify(journal, null, 2)); await file.sync(); }
  finally { await file.close(); }
  stage = "actual Auth signup link generation without invitation";
  // Same actual Auth signup hook, but no email is sent to a fictional recipient.
  // A server-generated confirmation link is not evidence of mailbox delivery.
  const created = await admin.auth.admin.generateLink({ type: "signup",
    email: journal.email, password: journal.password,
    options: { data: { dob: "1995-06-15", adult_attestation: true,
      terms_version: "2026-12-11", privacy_version: "2026-12-11" } },
  });
  assert.equal(created.error, null);
  assert.ok(created.data.user?.id && created.data.properties?.hashed_token);
  journal.id = created.data.user.id;
  await writeFile(path, JSON.stringify(journal, null, 2), { mode: 0o600 });
  const before = await admin.from("accounts").select("status,role,mode,cohort").eq("id", journal.id).single();
  assert.equal(before.error, null);
  assert.equal(before.data?.status, "pending_email");
  assert.equal(before.data?.role, "member");
  const denied = await publicClient.auth.signInWithPassword({ email: journal.email, password: journal.password });
  assert.equal(denied.error?.code, "email_not_confirmed");
  assert.equal(denied.data.session, null);
  stage = "actual confirmation activates the pending account";
  const verified = await publicClient.auth.verifyOtp({ type: "signup", token_hash: created.data.properties.hashed_token });
  assert.equal(verified.error, null); assert.ok(verified.data.user?.email_confirmed_at);
  const after = await admin.from("accounts").select("status").eq("id", journal.id).single();
  assert.equal(after.error, null); assert.equal(after.data?.status, "active");
  await publicClient.auth.signOut({ scope: "local" });
  console.log("PASS: actual no-invite Auth hook, pending account/unconfirmed login denial, real Auth token verification and activation. No email delivery claimed.");
  stage = "HTTPS browser login and disposable own deletion";
  const browser = await chromium.launch({ headless: true, channel: process.env.SMOKE_BROWSER_CHANNEL || undefined });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${base}/login`, { waitUntil: "load" });
    await page.getByLabel("Email", { exact: true }).fill(journal.email);
    await page.getByLabel("Password", { exact: true }).fill(journal.password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(u => u.pathname !== "/login");
    const me = await context.request.get(`${base}/api/v1/me`);
    assert.equal(me.status(), 200); assert.ok(me.headers()["cache-control"]?.includes("no-store"));
    assert.equal((await me.json()).data.account.id, journal.id);
    const erased = await context.request.post(`${base}/api/v1/privacy/deletion`, {
      headers: { Origin: base }, data: { password: journal.password, confirmation: "DELETE MY ACCOUNT" },
    });
    assert.equal(erased.status(), 200);
    assert.equal((await erased.json()).data.status, "completed");
    assert.equal((await admin.auth.admin.getUserById(journal.id)).error?.code, "user_not_found");
    journal.complete = true;
    await writeFile(path, JSON.stringify(journal, null, 2), { mode: 0o600 });
    console.log("PASS: newly verified account accesses real HTTPS identity; own deletion completed and Auth absence verified. Existing users unchanged.");
  } finally { await browser.close(); }
}
void main().catch(() => {
  console.error(`Hosted public-signup check stopped at: ${stage}. Private journal preserved; no reset or private diagnostics.`);
  process.exitCode = 1;
});
