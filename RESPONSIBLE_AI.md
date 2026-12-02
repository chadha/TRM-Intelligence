# TRM Intelligence — Responsible AI, Security & Governance Design

TRM Intelligence is engineered for enterprise hospitality finance where hallucinated accounting numbers, unauthorized cross-property data leakage, or autonomous pricing/labour changes carry immediate legal, financial, and operational risk.

---

## 1. Synthetic Dataset Disclosure & Provenance

- **Clear Disclosure:** All financial ledgers, departmental P&Ls, OTA channel breakdowns, F&B outlet margins, and historical recovery pilots represent a **deterministic synthetic hotel portfolio** (**Aurelia Hospitality Group**, 5 European properties, 13 months `2025-10`–`2026-10`, seed `20261001`).
- **Always-Visible UI Notice:** A persistent disclosure banner at the top of the application explicitly labels the dataset as synthetic (`Synthetic Demo Dataset · Seed 20261001`) so no stakeholder mistakes demonstration figures for audited production books.
- **Clear Separation of Forecast and Observation:** All post-implementation profit impact measurements distinguish strictly between **Forecast** (`PROPOSED` / `APPROVED`, `€0 observed post-close amount recorded`) and **Observed Post-Close Financial Variance** (`MEASURED`, backed by explicit closed-period ledger references such as `GL-MUC-2026-08..10-ROOMS`).

---

## 2. Human-in-the-Loop Decision Governance (Non-Autonomous by Design)

TRM Intelligence is a **decision-support system**, never an autonomous financial agent:
- **No Silent Execution:** The AI can investigate anomalies, quantify estimated profit impact, surface adversarial counter-risks, and rank actions—but it **cannot** alter OTA parity, change restaurant prices, modify housekeeping schedules, or commit budget without an explicit human decision.
- **Structured Executive Approval Gate:** Authorized roles (**General Manager**, **Group Revenue Manager**, **Finance Director**) must explicitly **Approve**, **Modify**, **Defer**, or **Reject** each proposed opportunity with rationale notes (`POST /api/opportunities/:id/decision`).
- **Closed-Loop Accountability:** Post-implementation outcomes (`POST /api/opportunities/:id/record-outcome`) record observed post-close profit vs. forecast variance so management can audit whether AI-assisted recommendations delivered real value.
- **Append-Only Prototype Audit Trail:** Every AI investigation, approval, rejection, post-close measurement, and evaluation run writes an append-only timestamped record within the running prototype process (`GET /api/audit-logs`) capturing actor, role, action type, entity ID, and summary.

---

## 3. Property-Level RBAC & Multi-Tenant Data Isolation

Implemented and server-enforced in `src/server/security/rbac.ts` (verified via live integration tests):

| Role | Allowed Property Scope | Can View Group Rollups | Can Approve / Record Outcomes |
|---|---|---|---|
| **General Manager** | All 5 properties (`GROUP`) | Yes | Yes |
| **Group Revenue Manager** | All 5 properties (`GROUP`) | Yes | Yes |
| **Finance Director** | All 5 properties (`GROUP`) | Yes | Yes |
| **Property Viewer** | **`PROP-BER` (Hotel Berlin Mitte) ONLY** | **No (Blocked)** | **No (HTTP 403)** |

### Verified Server Enforcement Results
- `GET /api/profitability?propertyId=PROP-BER` as `Property Viewer` → **HTTP 200 OK** (scoped exclusively to Hotel Berlin Mitte).
- `GET /api/profitability?propertyId=PROP-MUC` as `Property Viewer` → **HTTP 403 Forbidden** (cross-property access denied at API layer, not merely hidden in CSS).
- `POST /api/opportunities/OPP-BER-002/decision` as `Property Viewer` → **HTTP 403 Forbidden** (read-only role blocked from governance mutations).
- `GET /api/command-center` with mismatched tenant header (`x-trm-tenant: tenant_other_group`) → **HTTP 403 Forbidden** (tenant isolation enforced on every `/api/*` request).

---

## 4. Hallucination Mitigation & Financial Accuracy Safeguards

1. **Deterministic Math Isolation:** 100% of USALI metrics (`Occupancy`, `ADR`, `RevPAR`, `TRevPAR`, `NRevPAR`, `GOPPAR`, `GOP`, margins, ratios, variances) are computed deterministically in `src/server/engine/financialEngine.ts`. Verified by **23/23 passing deterministic evaluation scenarios (`100%`)** in `src/server/evaluation/evalSuite.ts`.
2. **Evidence Provenance Requirement:** Every AI investigation must cite verified ledger IDs (`GL-*`), anomaly IDs (`ANOM-*`), or Total Revenue Management policy docs (`KB-TRM-*`) inside `citedEvidenceRefs`, validated by Zod (`InvestigationSynthesisSchema`).
3. **Adversarial Risk Challenge:** Every investigation explicitly generates a counter-argument / execution risk summary (e.g., short-term occupancy dip risk when cutting OTA accelerators, or service-quality risk when tightening housekeeping rosters) so executives see downside risks alongside profit upside.
4. **Graceful Degradation:** If any external LLM provider fails, times out, hits rate limits, or emits invalid JSON, TRM Intelligence automatically falls back to its verified deterministic synthesizer (`1.6 ms`, `0%` failure) with transparent mode labeling—never crashing or displaying fabricated data.

---

## 5. Secret Management & Infrastructure Safety

- **Server-Side Keys Only:** `NEBIUS_API_KEY` and `GEMINI_API_KEY` live strictly in server environment variables and are never sent to the browser or stored in source control.
- **SSRF Protection:** `NEBIUS_BASE_URL` is restricted to HTTPS endpoints on an explicit Nebius domain allowlist (`api.tokenfactory.nebius.com`, `api.studio.nebius.ai`, `api.studio.nebius.com`).
- **Input Sanitization:** All route bodies and query parameters are validated with Zod schemas and strict property/period allowlists.
- **Zero Copyrighted Media in Repository:** Reference books used during domain research are strictly excluded from the repository (`.gitignore` blocks `*.pdf`, `*.epub`, and `public/assets/aistudio/*.pdf`).


## 6. Prototype limitations and causal interpretation

The seeded historical initiative figures are observed before/after ledger comparisons against a defined baseline. They are not randomized or controlled causal estimates, and should be described as observed variance rather than savings proven to have been caused by the recommendation. Governance decisions and audit entries are held in memory in this prototype and reset when the server process restarts; they are not durable append-only in-memory records. Role-switch headers are demonstration controls, not identity authentication. Use synthetic data only until durable storage and verified identity are implemented.
