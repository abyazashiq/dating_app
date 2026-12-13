/** Actual route adapter with a transport double that drains the original body. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { transpileModule, ModuleKind, ScriptTarget } from "typescript";

async function main() {
  const calls: unknown[][] = [];
  const service = Object.fromEntries(["listGames", "createGame", "getGame", "actOnGame"].map(name => [
    name, (...args: unknown[]) => { calls.push([name, ...args]); return { tested: true }; },
  ]));
  const transport = {
    handleApi: (handler: (context: { request: Request }) => Promise<unknown>) => async (request: Request) => {
      const body = request.body ? await request.arrayBuffer() : undefined;
      const guarded = new Request(request.url, {
        method: request.method, headers: request.headers, ...(body ? { body } : {}),
      });
      return Response.json(await handler({ request: guarded }));
    },
  };
  const source = await readFile("src/modules/games/api.ts", "utf8");
  const code = transpileModule(source, { compilerOptions: {
    module: ModuleKind.CommonJS, target: ScriptTarget.ES2022,
  } }).outputText;
  const exports: { gamesRoute?: (action: string) => (
    request: Request, context: { params: Promise<{ id: string; roundId?: string }> },
  ) => Promise<Response> } = {};
  // Only this checked-in adapter is evaluated; no user/remote source or provider.
  new Function("require", "exports", code)((name: string) => {
    if (name === "server-only") return {};
    if (name === "@/src/core/api") return transport;
    if (name === "./service") return service;
    throw new Error("Unexpected route dependency");
  }, exports);
  assert.ok(exports.gamesRoute);
  for (const action of ["list", "get", "create", "join", "answer", "reflect", "advance", "close"]) {
    calls.length = 0;
    const mutation = !["list", "get"].includes(action);
    const payload = { version: 2, requestId: "fixture-request", choice: 1 };
    const request = new Request("https://example.invalid/api", {
      method: mutation ? "POST" : "GET",
      ...(mutation ? { body: JSON.stringify(payload), headers: { "Content-Type": "application/json" } } : {}),
    });
    const response = await exports.gamesRoute(action)(request, {
      params: Promise.resolve({ id: "fixture-id", ...(action === "answer" ? { roundId: "fixture-round" } : {}) }),
    });
    assert.equal(response.status, 200);
    if (mutation) assert.equal(request.bodyUsed, true, "Regression must consume the original body");
    const expected = action === "list" ? ["listGames", "fixture-id"] : action === "get" ? ["getGame", "fixture-id"]
      : action === "create" ? ["createGame", "fixture-id", payload]
      : ["actOnGame", "fixture-id", action, payload, action === "answer" ? "fixture-round" : undefined];
    assert.deepEqual(calls, [expected]);
  }
  console.log("PASS: actual game HTTP adapter uses reconstructed guarded bodies for create/action/round mutations; list/get and promised params preserved.");
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
