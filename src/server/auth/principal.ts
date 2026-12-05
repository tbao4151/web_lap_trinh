/**
 * Pure authorization policy for a verified, non-anonymous Supabase identity.
 * Adapters MUST verify the user with Auth and fetch grants on every request.
 * This module deliberately has no access to cookies, client metadata or demo state.
 */
export type ElevatedRole = 'teacher' | 'admin';
export type VerifiedIdentity =
  | { kind: 'verified'; userId: string; isAnonymous: boolean }
  | { kind: 'unauthenticated' }
  | { kind: 'unavailable' };

export type Principal = Readonly<{
  userId: string;
  roles: readonly ('learner' | ElevatedRole)[];
}>;

export type PrincipalResolution =
  | { kind: 'authenticated'; principal: Principal }
  | { kind: 'unauthenticated' }
  | { kind: 'unavailable' };

export type AuthorizationDependencies = Readonly<{
  verifyIdentity: () => Promise<VerifiedIdentity>;
  readElevatedGrants: (verifiedUserId: string) => Promise<unknown>;
}>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isElevatedRole(value: unknown): value is ElevatedRole {
  return value === 'teacher' || value === 'admin';
}

/** No caching: a revoked grant must disappear on the next authorization check. */
export async function resolvePrincipal(deps: AuthorizationDependencies): Promise<PrincipalResolution> {
  try {
    const identity = await deps.verifyIdentity();
    if (identity.kind === 'unauthenticated') return { kind: 'unauthenticated' };
    if (identity.kind !== 'verified') return { kind: 'unavailable' };
    if (identity.isAnonymous === true) return { kind: 'unauthenticated' };
    if (identity.isAnonymous !== false || !UUID.test(identity.userId)) {
      return { kind: 'unavailable' };
    }
    const userId = identity.userId.toLowerCase();
    const rows = await deps.readElevatedGrants(userId);
    if (!Array.isArray(rows)) return { kind: 'unavailable' };
    const elevated = new Set<ElevatedRole>();
    for (const row of rows) {
      if (row === null || typeof row !== 'object' || Array.isArray(row)) return { kind: 'unavailable' };
      const record = row as Record<string, unknown>;
      if (record.user_id !== userId || !isElevatedRole(record.role) || elevated.has(record.role)) {
        return { kind: 'unavailable' };
      }
      elevated.add(record.role);
    }
    const roles: ('learner' | ElevatedRole)[] = ['learner'];
    for (const role of ['teacher', 'admin'] as const) if (elevated.has(role)) roles.push(role);
    return { kind: 'authenticated', principal: Object.freeze({ userId, roles: Object.freeze(roles) }) };
  } catch {
    // A transport or registry error is NOT an empty list of grants.
    // Do not leak raw provider errors, tokens, metadata or credentials.
    return { kind: 'unavailable' };
  }
}

/** Admin and teacher are independent grants, not an implicit hierarchy. */
export function hasRole(resolution: PrincipalResolution, role: 'learner' | ElevatedRole): boolean {
  return resolution.kind === 'authenticated' && resolution.principal.roles.includes(role);
}
