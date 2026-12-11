import type { AcceptanceRule } from "@/src/contracts";

export type NumericRange = { min: number; max: number };
export type TimeWindow = { earliest?: string; latest?: string; durationMonths?: number; certainty?: number };
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
export function numericRange(value: unknown): NumericRange | null {
  if (!record(value) || typeof value.min !== "number" || typeof value.max !== "number" ||
      !Number.isFinite(value.min) || !Number.isFinite(value.max) || value.min > value.max) return null;
  return { min: value.min, max: value.max };
}
export function stringSet(value: unknown): string[] | null {
  if (!Array.isArray(value) || !value.length || value.length > 100 ||
      !value.every(item => typeof item === "string" && item.length > 0 && item.length <= 200)) return null;
  return [...new Set(value)];
}
function dateValue(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date.getTime() : null;
}
/** Open-ended/uncertain dates do not establish a mutually agreed time window. */
export function timeRange(value: unknown): NumericRange | null {
  if (!record(value)) return null;
  const min = dateValue(value.earliest), max = dateValue(value.latest);
  return min !== null && max !== null && min <= max ? { min, max } : null;
}
export function overlaps(a: NumericRange, b: NumericRange): boolean {
  return Math.max(a.min, b.min) <= Math.min(a.max, b.max);
}

/**
 * Directed, allowlisted constraints. Undefined means unresolved, never permission.
 * Arbitrary executable conditions and category-index distances are not supported.
 */
export function accepts(rule: AcceptanceRule | null, value: unknown): boolean | undefined {
  if (value === null || value === undefined || !rule) return undefined;
  if (rule.type === "any") return true;
  if (rule.type === "set") {
    // Empty explicitly allowed positions means "none", unlike an empty actual
    // answer (unknown). The editor deliberately supports this user boundary.
    const allowed = Array.isArray(rule.values) && rule.values.length === 0 ? [] : stringSet(rule.values);
    if (!allowed) return undefined;
    if (!allowed.length) {
      const known = (typeof value === "string" && value.length > 0) || typeof value === "boolean" ||
        (typeof value === "number" && Number.isFinite(value)) || stringSet(value) || numericRange(value) || timeRange(value);
      return known ? false : undefined;
    }
    if (typeof value === "string") return allowed.includes(value);
    const actual = stringSet(value);
    return actual ? actual.every(item => allowed.includes(item)) : undefined;
  }
  if (rule.type === "range") {
    const allowed = numericRange(rule);
    if (!allowed) return undefined;
    if (typeof value === "number" && Number.isFinite(value)) return value >= allowed.min && value <= allowed.max;
    const actual = numericRange(value);
    return actual ? actual.min >= allowed.min && actual.max <= allowed.max : undefined;
  }
  if (rule.type !== "conditional" || !record(rule.args)) return undefined;
  switch (rule.ruleId) {
    case "set_overlap": {
      const allowed = stringSet(rule.args.values), actual = stringSet(value);
      return allowed && actual ? actual.some(item => allowed.includes(item)) : undefined;
    }
    case "range_overlap": {
      const allowed = numericRange(rule.args), actual = numericRange(value);
      return allowed && actual ? overlaps(allowed, actual) : undefined;
    }
    case "timeline_overlap": {
      const allowed = timeRange(rule.args), actual = timeRange(value);
      return allowed && actual ? overlaps(allowed, actual) : undefined;
    }
    default: return undefined;
  }
}
