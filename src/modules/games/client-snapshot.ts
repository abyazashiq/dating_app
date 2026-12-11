/** Browser-safe response gate. No assessment state is accepted here. */
export type AuthorizationRevision = { profile_low: number; profile_high: number; permission: number };
type VersionedGame = { id: string; state_version: number; authorization_revision: AuthorizationRevision };
const axes = ["profile_low", "profile_high", "permission"] as const;
export function acceptGameResponse(
  current: VersionedGame | undefined | null, next: VersionedGame,
  generation: number, latestGeneration: number,
): boolean {
  if (!next.authorization_revision ||
    axes.some(axis => !Number.isSafeInteger(next.authorization_revision[axis]) || next.authorization_revision[axis] < 0)) return false;
  // With no prior projection, retain the first valid authorization observation;
  // otherwise a superseded sanitized initial read could be forgotten entirely.
  if (!current || current.id !== next.id) return true;
  // Authorization is stronger than request issuance order: an older-issued
  // request can run later in the DB and observe withdrawal. Never discard that
  // new authorization knowledge merely because another request superseded it.
  return next.state_version >= current.state_version &&
    axes.every(axis => next.authorization_revision[axis] >= current.authorization_revision[axis]) &&
    (generation === latestGeneration || axes.some(axis => next.authorization_revision[axis] > current.authorization_revision[axis]));
}

export function reconcileGameResponses<T extends VersionedGame>(
  current: T[], incoming: T[], generation: number, latestGeneration: number,
): T[] {
  if (generation !== latestGeneration) {
    if (!current.length) return incoming.filter(game => acceptGameResponse(undefined, game, generation, latestGeneration));
    const candidates = new Map(incoming.map(game => [game.id, game]));
    return current.map(old => {
      const next = candidates.get(old.id);
      return next && acceptGameResponse(old, next, generation, latestGeneration) ? next : old;
    });
  }
  const previous = new Map(current.map(game => [game.id, game]));
  return incoming.flatMap(game => {
    const old = previous.get(game.id);
    return acceptGameResponse(old, game, generation, latestGeneration) ? [game] : old ? [old] : [];
  });
}

/** Keep authorization knowledge even when a game leaves the rendered list. */
export function rememberGameResponses<T extends VersionedGame>(
  known: Map<string, T>, incoming: T[], generation: number, latestGeneration: number,
): T[] {
  return incoming.flatMap(next => {
    const previous = known.get(next.id);
    if (acceptGameResponse(previous, next, generation, latestGeneration)) {
      known.set(next.id, next);
      return [next];
    }
    return previous ? [previous] : [];
  });
}
