# Security, Governance & Enterprise Architecture — TRM Intelligence

TRM Intelligence is designed for multi-property, multi-tenant hospitality deployment with defense-in-depth controls across API boundaries, secrets handling, role permissions, and decision auditability.

---

## 1. Verified Safeguards Implemented in This Build

- **Server-Side Secret Management:** `NEBIUS_API_KEY` and `GEMINI_API_KEY` are read strictly on the Express server via process environment variables. Nebius Token Factory is the primary reasoning provider; Gemini is a secondary fallback and benchmark baseline. It is never bundled into frontend code, exposed to browser storage, or requested via UI forms.
- **Multi-Tenant Isolation:** Every entity (`HotelProperty`, `DepartmentalMonthlyLedger`, `ProfitOpportunity`, `AuditLogEntry`) is scoped by `tenantId` (`tenant_aurelia_group`), enforced on every `/api/*` request via `attachTenantAndRoleContext` in `src/server/security/rbac.ts`. Requests targeting unauthorized tenants receive `403 Forbidden`.
- **Role-Based Access Control (RBAC):** Supports 4 hospitality roles (`General Manager`, `Group Revenue Manager`, `Finance Director`, `Property Viewer`). The `requireDecisionPermission` middleware and `DecisionGovernanceStore` both enforce server-side checks preventing read-only `Property Viewer` sessions from approving, rejecting, updating status, or posting period-close outcomes.
- **Strict Input Validation:** All `POST` routes (`/api/investigations/run`, `/api/opportunities/:id/decision`, `/api/opportunities/:id/record-outcome`) validate payloads with strict `zod` schemas, and all query parameters (`period`, `propertyId`) are allowlist-sanitized against canonical period/property sets.
- **Human-in-the-Loop Approval Gate:** Every opportunity enforces `requiresHumanApproval: true`. Transitioning an initiative to `IN_PROGRESS`, `IMPLEMENTED`, or `MEASURED` without prior approval throws a server-side gate error.
- **Evidence Integrity Gate:** Marking an opportunity `MEASURED` without verified post-implementation ledger data is blocked server-side.
- **Immutable Audit Trail:** Every AI investigation, approval, rejection, further-investigation request, status transition, period-close posting, and evaluation suite run appends a timestamped `AuditLogEntry` with actor, role, tenant, entity ID, and summary.
- **Safe Rendering:** React JSX text bindings are used throughout with zero `dangerouslySetInnerHTML` or raw HTML injection.

---

## 2. Honest Prototype-to-Production Gap Analysis

We explicitly do **not** claim full production readiness where only a prototype exists. Moving from this working demo to production multi-tenant enterprise rollout requires:

1. **Identity Provider & Verified JWT Auth:** Replace demo role-switch headers (`x-trm-role`, `x-trm-actor`) with OIDC/SAML SSO (e.g., Okta / Entra ID) issuing signed server-verified JWTs with tenant & property-ID claims.
2. **Persistent Encrypted Relational Database:** Migrate `DecisionGovernanceStore` and canonical tables from in-memory TypeScript storage to managed PostgreSQL with Row-Level Security (RLS) keyed on `tenant_id` and `property_id`.
3. **Production Observability:** Ship structured audit logs and agent step traces to OpenTelemetry / Cloud Logging with alerting on Gemini latency, fallback rate, and reconciliation failures.
4. **Live Hospitality Connectors:** Implement authenticated OAuth2/mTLS sync workers against the typed interfaces in `src/server/data/connectors.ts` (OPERA Cloud, Simphony, SAP/DATEV, SiteMinder).


## Demo authorization limitation

The current role switcher uses client-selectable `x-trm-role` and `x-trm-actor` headers for judging convenience. The server enforces the resulting role permissions and property scopes, but these headers do not authenticate a real person and must not be treated as secure identity claims. Do not use real customer data or expose the prototype as a production multi-tenant service. Replace the demo headers with verified identity tokens before any real deployment.
