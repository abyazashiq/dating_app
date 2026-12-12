/**
 * Compile-only regression functions. Never invoke these functions: deliberately
 * invalid queries must be rejected before any provider request can be made.
 * Top-level runtime assertions exercise only the pure JSON wire conversion.
 */
import assert from "node:assert/strict";
import type { createClient as serverClient } from "@/lib/supabase/server";
import type { createClient as browserClient } from "@/lib/supabase/client";
import type { createAdminClient } from "./admin-db";
import type { rpc } from "./db";
import type { trustRpc } from "@/src/modules/trust/repository";
import type { researchRpc } from "@/src/modules/research/repository";
import type { Database, TablesInsert } from "./database.generated";
import type { FunctionArgs } from "./database-types";
import { toJson } from "./database-types";

const domain = { revision: 1, optional: undefined, nested: { active: true, value: null }, array: ["choice", 2] };
const wire = { revision: 1, nested: { active: true, value: null }, array: ["choice", 2] };
assert.deepEqual(toJson(domain), wire);
assert.deepEqual(toJson([domain]), [wire]);
assert.equal(toJson(null), null);
assert.equal(domain.revision, 1);
assert.ok(Object.hasOwn(domain, "optional"));
console.log("PASS: JSON wire conversion preserves nested data, null, arrays and optional omission without mutation");

export function generatedClientChecks(
  server: Awaited<ReturnType<typeof serverClient>>,
  browser: ReturnType<typeof browserClient>,
  admin: ReturnType<typeof createAdminClient>,
) {
  server.from("accounts").select("id");
  browser.rpc("can_access_connection", { p_connection_id: "id" });
  admin.from("matching_readiness").upsert({ user_id: "id", profile_version: 1, ready: true });
  // @ts-expect-error Unknown table names must not reach PostgREST.
  server.from("not_a_database_table");
  // @ts-expect-error Browser clients also carry the generated schema.
  browser.from("not_a_database_table");
  // @ts-expect-error Privileged clients must not erase database typing.
  admin.from("not_a_database_table");
  // @ts-expect-error Unknown RPC names must be rejected.
  server.rpc("not_a_database_function");
  // @ts-expect-error Required generated arguments cannot be omitted.
  browser.rpc("can_access_connection", {});
  // @ts-expect-error RPC argument types must be checked.
  admin.rpc("check_rate_limit", { p_scope: "smoke", p_limit: "wrong" });
  // @ts-expect-error Required table write columns cannot be omitted.
  admin.from("matching_readiness").upsert({ ready: true });
  // @ts-expect-error Table write column types must be checked.
  server.from("accounts").update({ profile_version: "wrong" });
}

export function repositoryCallChecks(
  call: typeof rpc, trust: typeof trustRpc, research: typeof researchRpc,
) {
  call<boolean>("can_access_connection", { p_connection_id: "id" });
  call("list_connections");
  trust("trust_pair_allowed", { p_a: "a", p_b: "b" });
  research("research_dashboard");
  // @ts-expect-error An explicit domain DTO must not bypass function-name checks.
  call<boolean>("not_a_database_function");
  // @ts-expect-error Known function, wrong function's arguments.
  call<boolean>("can_access_connection", { p_scope: "smoke", p_limit: 1 });
  // @ts-expect-error Explicit domain result assertions cannot erase required arguments.
  call<boolean>("can_access_connection");
  // @ts-expect-error Extra RPC arguments must be rejected.
  call<boolean>("can_access_connection", { p_connection_id: "id", unexpected: true });
  // @ts-expect-error Trust's error-mapping wrapper must retain generated checking.
  trust<boolean>("trust_pair_allowed", { p_a: "a" });
  // @ts-expect-error Research's wrapper must reject invalid argument values.
  research("research_set_consent", { p_active: "wrong", p_version: "v1" });
}

export function generatedWriteChecks(
  args: FunctionArgs<"commit_assessment">,
  write: TablesInsert<"matching_scores">,
) {
  const checkedArgs: Database["public"]["Functions"]["commit_assessment"]["Args"] = args;
  const checkedWrite: Database["public"]["Tables"]["matching_scores"]["Insert"] = write;
  return { checkedArgs, checkedWrite };
}
