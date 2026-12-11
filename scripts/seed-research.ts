import type { SeedContext, SeedIntegration } from "./seed";

interface Release {
  cohort: string;
  synthetic: boolean;
  minimumGroup: number;
  minimumComplement: number;
  cells: { label: string; count: number | null; suppressed: boolean }[];
  releasedAt: string | null;
}

/** Validate only authorized aggregate output; never query/modify private cohort rows. */
export function verifyResearchRelease(value: unknown): { total: number | null; suppressed: number } {
  const release = value as Release;
  if (!release || release.cohort !== "synthetic-research-demo" || release.synthetic !== true ||
    release.minimumGroup !== 30 || release.minimumComplement !== 30 ||
    !Array.isArray(release.cells) || release.cells.length !== 2 || !release.releasedAt ||
    new Set(release.cells.map(cell => cell.label)).size !== 2 ||
    !release.cells.every(cell => ["open", "not_sure_or_not_open"].includes(cell.label))) {
    throw new Error("Unexpected research aggregate contract");
  }
  for (const cell of release.cells) {
    if (typeof cell.suppressed !== "boolean" ||
      (cell.suppressed ? cell.count !== null : !Number.isInteger(cell.count) || cell.count! < 30)) {
      throw new Error("Research cell violates suppression contract");
    }
  }
  const suppressed = release.cells.filter(cell => cell.suppressed).length;
  // A binary complement must also disappear: never derive a hidden denominator.
  if (suppressed && suppressed !== 2) throw new Error("Research complement suppression failed");
  if (suppressed) return { total: null, suppressed };
  const total = release.cells.reduce((sum, cell) => sum + cell.count!, 0);
  if (release.cells.some(cell => total - cell.count! < release.minimumComplement)) throw new Error("Unsafe research complement");
  return { total, suppressed };
}

/**
 * Migration 100000 owns exactly 120 consented fictional rows (80/40).
 * Moderator-authorized RPC checks the actual approved release, not invented
 * research tables, fake dating accounts or a service-role bypass of actor checks.
 */
export const seedResearchFixtures: SeedIntegration = async (context: SeedContext) => {
  if (!context.researchClient) throw new Error("Research verification requires an authenticated evaluation moderator client");
  const { data, error } = await context.researchClient.rpc("research_release");
  if (error) throw new Error("Moderator-authorized research release refused");
  const release = verifyResearchRelease(data);
  const { data: dashboard, error: dashboardError } = await context.researchClient.rpc("research_dashboard");
  if (dashboardError) throw new Error("Moderator research dashboard verification failed");
  const verified = verifyResearchRelease(dashboard);
  const first = data as Release;
  const second = dashboard as Release;
  const cellsKey = (value: Release) => JSON.stringify([...value.cells].sort((a, b) => a.label.localeCompare(b.label)));
  if (verified.total !== release.total || verified.suppressed !== release.suppressed ||
    first.releasedAt !== second.releasedAt || cellsKey(first) !== cellsKey(second)) {
    throw new Error("Research release changed during verification");
  }
  return {
    complete: verified.total === 120 && verified.suppressed === 0,
    detail: verified.total === null
      ? "Actual release is complement-suppressed; preserved, no raw count or seed reset attempted."
      : `Authorized release reports ${verified.total} isolated fictional consented records with group/complement >=30. Migration owns cohort; no dating account consent changed.`,
  };
};
