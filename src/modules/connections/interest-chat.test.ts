/**
 * Disposable local SQL regressions. Two independent empty databases replay all
 * migrations; no .env, external provider or hosted database calls.
 * PGlite serializes execution: these test both race orderings, not live contention.
 */
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

async function run(attempt: number) {
  const db = new PGlite({ extensions: { pgcrypto } });
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema extensions;
      create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz default now(), raw_user_meta_data jsonb default '{}');
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid;
      $$;
      create function auth.role() returns text language sql stable as $$
        select coalesce(nullif(current_setting('request.jwt.claim.role',true),''),'authenticated');
      $$;
      grant usage on schema public,auth,extensions to anon,authenticated,service_role;
      grant execute on function auth.uid(),auth.role() to anon,authenticated,service_role;
      create schema storage;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      create table storage.objects(bucket_id text,name text,owner_id text);
      alter table storage.objects enable row level security;
    `);
    const files = (await readdir("supabase/migrations")).filter(f => f.endsWith(".sql")).sort();
    for (const file of files) await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
    console.log(`PASS replay ${attempt}: ${files.length} migrations applied to empty PostgreSQL`);
    const users = Array.from({ length: 4 }, (_, i) => `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`);
    await db.query(`insert into public.invites(code_hash,expires_at,max_uses)
      values(encode(extensions.digest('local-interest-chat-only','sha256'),'hex'),now()+interval '1 day',10)`);
    for (const [index, id] of users.entries()) {
      await db.query(`insert into auth.users(id,email,raw_user_meta_data) values($1,$2,$3::jsonb)`,
        [id, `interest-chat-${index}@example.invalid`, JSON.stringify({
          dob: "1998-01-01", invite_code: "local-interest-chat-only", adult_attestation: true,
          terms_version: "2026-12-11", privacy_version: "2026-12-11",
        })]);
      await db.query(`insert into public.member_profiles(user_id,display_name,city_id,bio,gender,intention,avatar_seed)
        values($1,$2,'bengaluru','Fictional SQL regression','nonbinary','long-term','grove')`, [id, `Fictional ${index}`]);
      await db.query(`insert into public.partner_preferences(user_id,min_age,max_age,genders,city_ids,intentions)
        values($1,18,80,array['nonbinary'],array['bengaluru'],array['long-term'])`, [id]);
      await db.query(`update public.accounts set onboarding_complete=true,profile_version=1,discovery_state='active' where id=$1`, [id]);
      await db.query(`with m as (insert into public.memberships(user_id,plan_id,credits_granted,clock_started_at)
        values($1,'groundwork-v1',5,now()) returning id)
        insert into public.credit_entries(user_id,membership_id,event_key,kind,available_delta,reserved_delta,consumed_delta)
        select $1,m.id,$2,'grant',5,0,0 from m`, [id, `test-grant:${id}`]);
    }
    async function actor(id: string, role = "authenticated") {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
      await db.exec(`set role ${role}`);
    }
    async function value<T>(sql: string, params: unknown[] = []): Promise<T> {
      return (await db.query<{ value: T }>(sql, params)).rows[0].value;
    }
    async function recommendation(owner: string, target: string) {
      await db.exec("reset role");
      return value<string>(`with batch as (
        insert into public.recommendation_batches(user_id,profile_version) values($1,1) returning id
      ) insert into public.recommendations(batch_id,user_id,candidate_id,rank,profile_versions,scores)
        select batch.id,$1,$2,1,'{"viewer":1,"candidate":1}','{"mutual":0.9}' from batch returning id as value`, [owner, target]);
    }
    type Interest = { id: string; recommendationId: string; status: string; displayName: string | null };
    const a = await recommendation(users[0], users[1]);
    const b = await recommendation(users[1], users[0]);
    await actor(users[0]);
    await db.query("select public.respond_recommendation($1,'interest')", [a]);
    const pending = (await value<Interest[]>("select public.list_outgoing_interests() as value"))[0];
    assert.equal(pending.status, "pending");
    assert.equal(pending.displayName, "Fictional 1");
    assert.deepEqual(Object.keys(pending).sort(), ["createdAt", "displayName", "expiresAt", "id", "recommendationId", "status"]);
    assert.ok(!JSON.stringify(pending).includes(users[1]), "No candidate/account UUID leaves interest projection");
    await assert.rejects(() => db.query("select * from public.interests"), /permission denied/);
    await actor(users[1]);
    assert.deepEqual(await value("select public.list_outgoing_interests() as value"), [], "Incoming interests invisible");
    await assert.rejects(() => db.query("select public.withdraw_interest($1,$2)", [pending.id, a]), /NOT_FOUND/);
    await actor(users[0], "anon");
    await assert.rejects(() => db.query("select public.list_outgoing_interests()"), /permission denied/);
    await assert.rejects(() => db.query("select public.withdraw_interest($1,$2)", [pending.id, a]), /permission denied/);
    await actor(users[0]);
    for (let n = 0; n < 2; n++) assert.equal((await value<Interest>("select public.withdraw_interest($1,$2) as value", [pending.id, a])).status, "withdrawn");
    await assert.rejects(() => db.query("select public.respond_recommendation($1,'interest')", [a]), /STALE_STATE/);
    await actor(users[1]);
    assert.equal((await value<{ connectionId: string | null }>("select public.respond_recommendation($1,'interest') as value", [b])).connectionId, null);
    assert.deepEqual(await value("select public.membership_balance() as value"), { available: 5, reserved: 0, consumed: 0 });
    const renewed = await recommendation(users[0], users[1]);
    await actor(users[0]);
    const connection = (await value<{ connectionId: string }>("select public.respond_recommendation($1,'interest') as value", [renewed])).connectionId;
    assert.ok(connection);
    assert.equal((await value<Interest>("select public.withdraw_interest($1,$2) as value", [pending.id, a])).status, "stale", "Delayed withdrawal cannot affect a newer recommendation");
    for (let n = 0; n < 2; n++) assert.equal((await value<Interest>("select public.withdraw_interest($1,$2) as value", [pending.id, renewed])).status, "accepted");
    assert.deepEqual(await value("select public.membership_balance() as value"), { available: 4, reserved: 1, consumed: 0 });
    console.log("PASS: private sender projection, unauthorized/anon denial, withdrawal-first and acceptance-first schedules, idempotency and credit invariants");

    const expiring = await recommendation(users[2], users[3]);
    await actor(users[2]);
    await db.query("select public.respond_recommendation($1,'interest')", [expiring]);
    const expiringId = (await value<Interest[]>("select public.list_outgoing_interests() as value"))[0].id;
    await db.exec("reset role");
    await db.query("update public.accounts set profile_version=2 where id=$1", [users[3]]);
    await actor(users[2]);
    const stale = (await value<Interest[]>("select public.list_outgoing_interests() as value"))[0];
    assert.equal(stale.status, "stale"); assert.equal(stale.displayName, null);
    await db.exec("reset role");
    await db.query("update public.recommendations set expires_at=now()-interval '1 second' where id=$1", [expiring]);
    await actor(users[2]);
    assert.equal((await value<Interest[]>("select public.list_outgoing_interests() as value"))[0].status, "expired");
    await db.exec("reset role");
    assert.equal(await value("select status as value from public.interests where id=$1", [expiringId]), "pending", "GET has no mutation");
    await actor(users[2]);
    assert.equal((await value<Interest>("select public.withdraw_interest($1,$2) as value", [expiringId, expiring])).status, "expired");
    console.log("PASS: stale/expired safe states, no stale name disclosure, read-only listing");

    await db.exec("reset role");
    // Seed >2 pages with timestamp ties. Fixture writes are not rate-limit bypass APIs.
    await db.query(`insert into public.messages(connection_id,sender_id,client_message_id,body,created_at)
      select $1,$2,gen_random_uuid(),'Fictional history '||n,
       '2026-01-01'::timestamptz + (n/3)*interval '1 second'
      from generate_series(1,123) n`, [connection, users[1]]);
    await actor(users[0]);
    type Message = { id: string; created_at: string; is_own: boolean; client_message_id: string };
    const latest = await value<Message[]>("select public.get_messages($1) as value", [connection]);
    assert.equal(latest.length, 50);
    const history: Message[] = [];
    let cursor = { created_at: "1970-01-01T00:00:00Z", id: "00000000-0000-0000-0000-000000000000" };
    for (let page = 0; page < 10; page++) {
      const batch = await value<Message[]>("select public.get_messages_after($1,$2,$3) as value", [connection, cursor.created_at, cursor.id]);
      history.push(...batch);
      if (batch.length < 50) break;
      cursor = batch.at(-1)!;
    }
    assert.equal(history.length, 123); assert.equal(new Set(history.map(m => m.id)).size, 123);
    assert.deepEqual(history.slice(-50), latest);
    const earlier = await value<Message[]>("select public.get_messages($1,$2,$3) as value", [connection, latest[0].created_at, latest[0].id]);
    assert.equal(earlier.length, 50); assert.ok(!earlier.some(m => latest.some(n => n.id === m.id)));
    await assert.rejects(() => db.query("select public.get_messages_after($1,null,null)", [connection]), /STALE_STATE/);
    const clientId = crypto.randomUUID();
    const sent = await value<Message>("select public.send_message($1,$2,'A fictional retry') as value", [connection, clientId]);
    assert.equal(sent.is_own, true);
    assert.deepEqual(await value("select public.send_message($1,$2,'A fictional retry') as value", [connection, clientId]), sent);
    await actor(users[1]);
    await db.query("select public.send_message($1,$2,'Same UUID, different sender')", [connection, clientId]);
    await actor(users[0]);
    const echoes = await value<Message[]>("select public.get_messages_after($1,$2,$3) as value", [connection, latest.at(-1)!.created_at, latest.at(-1)!.id]);
    assert.equal(echoes.filter(m => m.client_message_id === clientId && m.is_own).length, 1);
    assert.equal(echoes.filter(m => m.client_message_id === clientId && !m.is_own).length, 1);
    await actor(users[2]);
    await assert.rejects(() => db.query("select public.get_messages($1)", [connection]), /NOT_FOUND/);
    await assert.rejects(() => db.query("select public.get_messages_after($1,$2,$3)", [connection, latest[0].created_at, latest[0].id]), /NOT_FOUND/);
    await db.exec("reset role");
    const second = await value<string>(`insert into public.connections(user_low,user_high,cohort)
      values($1,$2,'evaluation') returning id as value`, [users[0], users[2]]);
    await actor(users[0]);
    await assert.rejects(() => db.query("select public.send_message($1,$2,'Wrong space retry')", [second, clientId]), /STALE_STATE/);
    const ownNotification = await value<string>("select id as value from public.notifications where entity_id=$1 limit 1", [connection]);
    assert.ok(ownNotification);
    await db.query("select public.read_notification($1)", [ownNotification]);
    const readAt = await value<string>("select read_at::text as value from public.notifications where id=$1", [ownNotification]);
    await db.query("select public.read_notification($1)", [ownNotification]);
    assert.equal(await value("select read_at::text as value from public.notifications where id=$1", [ownNotification]), readAt);
    assert.equal(await value<number>("select count(*)::int as value from public.notifications where user_id<>auth.uid()"), 0);
    await actor(users[2]);
    await assert.rejects(() => db.query("select public.read_notification($1)", [ownNotification]), /NOT_FOUND/);
    await actor(users[0]);
    await db.query("select public.close_connection($1)", [connection]);
    await assert.rejects(() => db.query("select public.send_message($1,$2,'Closed')", [connection, crypto.randomUUID()]), /NOT_FOUND|CONNECTION_CLOSED/);
    assert.ok((await value<Message[]>("select public.get_messages($1) as value", [connection])).length);
    console.log("PASS: 123-message ascending catchup, timestamp ties, backward pagination, sender UUID dedup, cross-connection guards and closed-send denial");
    await db.query("select public.trust_block($1)", [users[2]]);
    await assert.rejects(() => db.query("select public.get_messages($1)", [second]), /NOT_FOUND/);
    await assert.rejects(() => db.query("select public.get_messages_after($1,$2,$3)", [second, latest[0].created_at, latest[0].id]), /NOT_FOUND/);
    await db.exec("reset role");
    await db.query("update public.accounts set status='suspended' where id=$1", [users[0]]);
    await actor(users[0]);
    await assert.rejects(() => db.query("select public.list_outgoing_interests()"), /NOT_FOUND/);
    await assert.rejects(() => db.query("select public.withdraw_interest($1,$2)", [pending.id, renewed]), /NOT_FOUND/);
    console.log("PASS: owner-only idempotent notification read, immediate blocked history denial and inactive actor denial");
  } finally { await db.close(); }
}
async function main() { await run(1); await run(2); }
main().catch(e => { console.error(e); process.exitCode = 1; });
