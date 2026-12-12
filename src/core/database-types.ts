import type { Database, Json } from "./database.generated";

export type FunctionName = keyof Database["public"]["Functions"];
export type FunctionArgs<N extends FunctionName> = Database["public"]["Functions"][N]["Args"];
export type FunctionResult<N extends FunctionName> = Database["public"]["Functions"][N]["Returns"];
export type RpcArguments<N extends FunctionName> =
  Record<string, never> extends FunctionArgs<N> ? [args?: FunctionArgs<N>] : [args: FunctionArgs<N>];
/** Discriminated tuples retain name/argument correlation even with an explicit DTO generic. */
export type FunctionCall = {
  [N in FunctionName]: [name: N, ...args: RpcArguments<N>]
}[FunctionName];

/**
 * Domain interfaces need not have JSON index signatures. Serialize at the write
 * boundary, matching the provider's JSON wire format (including omitted optional
 * properties). This is conversion, not domain validation.
 */
export function toJson(value: unknown): Json {
  return JSON.parse(JSON.stringify(value)) as Json;
}
