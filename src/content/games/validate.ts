import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { mechanics } from "./index";

const sql = readFileSync(new URL("../../../supabase/migrations/20261211070000_games.sql", import.meta.url), "utf8");
const scenes = [...sql.matchAll(/\('([^']+)','(mind|adventure|story|perspectives|life|new)','([^']*)','(\[[^\n]+\])'\)/g)]
  .map(([, id, mechanic, scene, options]) => ({ id, mechanic, scene, options: JSON.parse(options) as string[] }));
assert.equal(scenes.length, 24, "Exactly 24 authored templates must be present");
assert.equal(new Set(scenes.map(s => s.id)).size, 24);
assert.equal(new Set(scenes.map(s => s.scene)).size, 24);
for (const mechanic of mechanics) assert.equal(scenes.filter(s => s.mechanic === mechanic.id).length, 4, mechanic.id);
for (const scene of scenes) {
  assert(scene.scene.length > 50, scene.id);
  assert.equal(scene.options.length, 4, scene.id);
  assert.equal(new Set(scene.options).size, 4, scene.id);
}
assert(sql.includes("limit 3 loop"), "Games use three rounds");
assert(sql.includes("required_permissions=array['hypothetical_future']"));
console.log("Games content: 24 distinct scenes, six mechanics × four scenes; four options per scene; three-round bundles.");
