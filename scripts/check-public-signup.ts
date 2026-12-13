/** Disposable PostgreSQL checks; no hosted users, provider calls or mail. */
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

async function main() {
  const db = new PGlite({ extensions: { pgcrypto } });
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema extensions; create schema storage;
      create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb default '{}');
      create table auth.sessions(id uuid primary key,user_id uuid);
      create table auth.refresh_tokens(id bigint primary key,user_id text);
      create table storage.objects(bucket_id text,name text,owner_id text);
      create function auth.uid() returns uuid language sql stable as $$
       select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create function auth.role() returns text language sql stable as $$ select 'authenticated'::text $$;
      grant usage on schema public,auth,extensions to anon,authenticated,service_role;
      grant execute on function auth.uid(),auth.role() to anon,authenticated,service_role;
    `);
    const migrations = (await readdir("supabase/migrations")).filter(x => x.endsWith(".sql")).sort();
    for (const migration of migrations) await db.exec(await readFile(`supabase/migrations/${migration}`, "utf8"));
    const value = async <T,>(query: string, args: unknown[] = []) => (await db.query<{ v: T }>(query, args)).rows[0].v;
    const adult = { dob: "1995-06-15", adult_attestation: true, terms_version: "2026-12-11", privacy_version: "2026-12-11" };
    const signup = (metadata: Record<string, unknown> = adult, confirmed = false, email = "fictional@example.invalid") => {
      const id = crypto.randomUUID();
      return db.query("insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,$2,$3,$4::jsonb)", [
        id, email, confirmed ? new Date().toISOString() : null, JSON.stringify(metadata),
      ]).then(() => id);
    };
    const pending = await signup({ ...adult, role: "admin", status: "active", mode: "live", cohort: "admin", email_verified: true });
    assert.equal(await value("select status v from public.accounts where id=$1", [pending]), "pending_email");
    assert.equal(await value("select role v from public.accounts where id=$1", [pending]), "member");
    assert.equal(await value("select mode v from public.accounts where id=$1", [pending]), "evaluation");
    assert.equal(await value("select cohort v from public.accounts where id=$1", [pending]), "evaluation");
    assert.equal(await value("select count(*)::int v from public.consents where user_id=$1", [pending]), 3);
    assert.deepEqual(await value("select raw_user_meta_data v from auth.users where id=$1", [pending]), {});
    assert.equal(await value("select count(*)::int v from public.invites"), 0, "Signup requires no invite record");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [pending]);
    await db.exec("set role authenticated");
    assert.equal(await value("select public.account_is_active() v"), false);
    assert.equal(await value("select count(*)::int v from public.accounts"), 0, "Even a forged authenticated JWT identity cannot read member rows before confirmation");
    await assert.rejects(() => db.query("select public.identity_save_profile(null,null,0)"));
    await assert.rejects(() => db.query("select public.get_own_arrangements()"));
    await assert.rejects(() => db.query("select public.get_discovery()"));
    await db.exec("reset role");
    await db.query("update auth.users set email_confirmed_at=now() where id=$1", [pending]);
    assert.equal(await value("select status v from public.accounts where id=$1", [pending]), "active");
    await db.exec("set role authenticated");
    assert.equal(await value("select public.account_is_active() v"), true);
    assert.equal(await value("select count(*)::int v from public.accounts"), 1);
    await db.exec("reset role");
    const legacy = await signup({ ...adult, invite_code: "invalid-or-expired-no-longer-a-gate" }, true);
    assert.equal(await value("select status v from public.accounts where id=$1", [legacy]), "active");
    for (const metadata of [
      { ...adult, adult_attestation: false }, { ...adult, terms_version: "old" },
      { ...adult, privacy_version: "" }, { ...adult, dob: "2020-01-01" },
      { ...adult, dob: "1800-01-01" }, { ...adult, dob: "2001-02-29" },
      { ...adult, dob: "June 15 1995" }, { ...adult, dob: null },
    ]) await assert.rejects(() => signup(metadata));
    await assert.rejects(() => signup(adult, false, ""));
    for (const status of ["suspended", "deleted"]) {
      const id = await signup();
      await db.query("update public.accounts set status=$2 where id=$1", [id, status]);
      await db.query("update auth.users set email_confirmed_at=now() where id=$1", [id]);
      assert.equal(await value("select status v from public.accounts where id=$1", [id]), status);
    }
    await db.query("update auth.users set email_confirmed_at=null where id=$1", [pending]);
    assert.equal(await value("select status v from public.accounts where id=$1", [pending]), "pending_email");
    assert.equal(await value(`select count(*)::int v from pg_proc p join pg_namespace n on n.oid=p.pronamespace
      where n.nspname='public' and has_function_privilege('anon',p.oid,'execute')`), 0);
    for (const role of ["anon", "authenticated", "service_role"]) {
      assert.equal(await value("select has_function_privilege($1,'public.internal_sync_email_confirmation()','execute') v", [role]), false);
    }
    console.log(`PASS: ${migrations.length} migrations; invite-free signup, unverified RLS/RPC denial, confirmation activation, metadata/consent/age guards, non-resurrection and grants.`);
  } finally { await db.close(); }
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
