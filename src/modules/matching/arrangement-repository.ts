import "server-only";
import { rpc } from "@/src/core/db";
import { saveArrangementsSchema, arrangementsSchema, type OwnArrangements } from "./arrangements";

function parseOwn(value: OwnArrangements): OwnArrangements {
  return { declarations: arrangementsSchema.parse(value.declarations), profileVersion: value.profileVersion };
}
export async function getOwnArrangements(): Promise<OwnArrangements> {
  return parseOwn(await rpc<OwnArrangements>("get_own_arrangements"));
}
export async function saveOwnArrangements(input: unknown): Promise<OwnArrangements> {
  const { declarations, version } = saveArrangementsSchema.parse(input);
  return parseOwn(await rpc<OwnArrangements>("set_own_arrangements", {
    p_declarations: declarations, p_version: version,
  }));
}
