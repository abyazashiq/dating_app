import assert from "node:assert/strict";
import { PROFILE_IMAGE_MAX_BYTES, PROFILE_MULTIPART_MAX_BYTES } from "../src/core/media-limits";

async function main() {
  assert.ok(PROFILE_MULTIPART_MAX_BYTES < 4_500_000, "Must fit default host body limit, without a paid/beta exception");
  const data = new FormData();
  data.set("file", new File([new Uint8Array(PROFILE_IMAGE_MAX_BYTES)], `${"a".repeat(200)}.jpg`, { type: "image/jpeg" }));
  const request = new Request("https://example.invalid/api/v1/media/profile", { method: "POST", body: data });
  assert.ok((await request.arrayBuffer()).byteLength <= PROFILE_MULTIPART_MAX_BYTES, "Maximum file plus multipart overhead must fit route limit");
  console.log("PASS: 4 MiB image plus multipart overhead fits default Vercel body limit");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
