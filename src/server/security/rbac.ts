import type { Request, Response, NextFunction } from 'express';
import type { TenantId, UserRole } from '../../shared/types.ts';
import { PROPERTIES, TENANT_ID } from '../data/syntheticDataset.ts';

export interface RequestAuthContext {
  tenantId: TenantId;
  actor: string;
  role: UserRole;
  allowedPropertyIds: string[];
  canApproveDecisions: boolean;
}

const VALID_ROLES: UserRole[] = [
  'General Manager',
  'Group Revenue Manager',
  'Finance Director',
  'Property Viewer',
];

const DEFAULT_ACTORS: Record<UserRole, string> = {
  'General Manager': 'Katrin Lindner',
  'Group Revenue Manager': 'Stefan Weber',
  'Finance Director': 'Dr. Claudia Richter',
  'Property Viewer': 'Hotel Operations Analyst',
};

export interface AuthenticatedRequest extends Request {
  authContext?: RequestAuthContext;
}

/**
 * Multi-tenant isolation & role-based access middleware.
 * NOTE: In this prototype demonstration, executive role switching is provided via
 * explicit request headers so reviewers can test RBAC guardrails (e.g., Property Viewer
 * blocked from approving financial decisions). Production deployments must bind these
 * claims to verified SSO / OIDC JWT tokens.
 */
export function attachTenantAndRoleContext(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const headerTenant = (req.header('x-trm-tenant') || TENANT_ID).trim();
  if (headerTenant !== TENANT_ID) {
    res.status(403).json({
      error: 'Tenant isolation violation: requested tenant is not authorized for this workspace.',
    });
    return;
  }

  const rawRole = (req.header('x-trm-role') || 'General Manager').trim() as UserRole;
  const role: UserRole = VALID_ROLES.includes(rawRole) ? rawRole : 'General Manager';
  const rawActor = (req.header('x-trm-actor') || DEFAULT_ACTORS[role]).trim();
  const actor = rawActor.slice(0, 80) || DEFAULT_ACTORS[role];

  const allPropIds = PROPERTIES.map((p) => p.propertyId);
  const canApproveDecisions = role !== 'Property Viewer';
  // Property-level access control: Property Viewer is strictly isolated to Hotel Berlin Mitte (PROP-BER)
  const allowedPropertyIds = role === 'Property Viewer' ? ['PROP-BER'] : allPropIds;

  req.authContext = {
    tenantId: TENANT_ID,
    actor,
    role,
    allowedPropertyIds,
    canApproveDecisions,
  };

  next();
}

/**
 * Enforces property-level data isolation on every read & investigation route.
 * Group roles see all 5 properties; property-scoped roles are restricted to their assigned property.
 */
export function resolveAuthorizedPropertyScope(
  authContext: RequestAuthContext | undefined,
  requestedPropertyId: string | null
): { allowed: true; effectivePropertyId: string | null } | { allowed: false; error: string } {
  if (!authContext) {
    return { allowed: false, error: 'Missing authentication context.' };
  }

  const isGroupScoped = authContext.allowedPropertyIds.length === PROPERTIES.length;
  if (isGroupScoped) {
    return { allowed: true, effectivePropertyId: requestedPropertyId };
  }

  // Property-scoped role (e.g., Property Viewer assigned only to PROP-BER)
  if (requestedPropertyId && !authContext.allowedPropertyIds.includes(requestedPropertyId)) {
    return {
      allowed: false,
      error: `Property-level isolation violation: role "${authContext.role}" is authorized only for [${authContext.allowedPropertyIds.join(', ')}] and cannot access "${requestedPropertyId}".`,
    };
  }

  return {
    allowed: true,
    effectivePropertyId: authContext.allowedPropertyIds[0] ?? null,
  };
}

export function requireDecisionPermission(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.authContext?.canApproveDecisions) {
    res.status(403).json({
      error: `Role "${req.authContext?.role ?? 'Unknown'}" has read-only permissions and cannot approve, reject, or mutate financial decisions.`,
    });
    return;
  }
  next();
}

