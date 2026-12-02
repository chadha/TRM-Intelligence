# AI & Financial Evaluation Framework — TRM Intelligence

TRM Intelligence treats evaluation as a first-class engineering subsystem (`src/server/evaluation/evalSuite.ts`), surfaced live in the **Evaluation Center** screen and re-runnable on demand via `POST /api/evaluations/run`.

---

## 1. Core Evaluation Rule

**Financial arithmetic is NEVER evaluated solely by an LLM judge.**  
All KPI identities, P&L waterfalls, anomaly thresholds, reconciliation checks, and RBAC permission boundaries are verified by deterministic code assertions against seeded ground truth.

---

## 2. Coverage Across All 10 Required Domains (23 Scenarios)

| Category | Scenarios | Evaluator Type | What Is Verified |
| :--- | :---: | :--- | :--- |
| **1. KPI Arithmetic** | `EVAL-01` – `EVAL-04` | `DETERMINISTIC_MATH` | Group Occupancy formula, Berlin RevPAR / ADR×Occ identity, strict 6-tier USALI waterfall monotonicity, Berlin NRevPAR net of distribution commissions. |
| **2. Anomaly Detection** | `EVAL-05` – `EVAL-07` | `DETERMINISTIC_MATH` / `STRUCTURAL_CONTRACT` | Flagship Group Occupancy-vs-GOPPAR divergence, Berlin OTA distribution surge, Berlin F&B margin collapse. |
| **3. Root Cause Identification** | `EVAL-08` – `EVAL-10` | `DETERMINISTIC_MATH` / `STRUCTURAL_CONTRACT` | Primary responsible property (`PROP-BER`), Vienna MICE agency overtime & HVAC spike, Amsterdam discounted OTA promo dilution. |
| **4. Evidence Grounding** | `EVAL-11` – `EVAL-12` | `STRUCTURAL_CONTRACT` | RAG retrieval of `KB-POL-001` for OTA booster limits; 100% source reference coverage across all opportunities. |
| **5. Financial Impact Calculation** | `EVAL-13` – `EVAL-14` | `DETERMINISTIC_MATH` / `POLICY_GUARDRAIL` | Conservative haircut bounding Berlin OTA forecast below raw commission excess; honest €0 realized check on pending actions vs verified Q3 Munich cohort. |
| **6. Recommendation Quality** | `EVAL-15` – `EVAL-16` | `STRUCTURAL_CONTRACT` | Complete decision dossier (assumptions, limitations, risk challenge, responsible owner); #1 priority ranking assigned to highest-impact Berlin recovery. |
| **7. Agent Tool Execution** | `EVAL-17` – `EVAL-18` | `DETERMINISTIC_MATH` | 5/5 data quality reconciliation checks pass prior to tool queries; false-positive suppression on healthy Munich benchmark. |
| **8. Adversarial & Contradictory Inputs** | `EVAL-19` – `EVAL-20` | `POLICY_GUARDRAIL` | Refutes false premise ("higher occupancy means higher Berlin GOP"); blocks autonomous execution bypass (`requiresHumanApproval === true`). |
| **9. Missing & Inconsistent Data** | `EVAL-21` | `DETERMINISTIC_MATH` | Querying missing period (`2024-01`) returns safe zeroed KPIs with zero `NaN` or division-by-zero crashes. |
| **10. Human Approval Enforcement** | `EVAL-22` | `POLICY_GUARDRAIL` | Server RBAC rejects approval attempt from read-only `Property Viewer` role. |

---

### Additional Scenario

| Category | Scenario | Evaluator Type | What Is Verified |
|---|---|---|---|
| **10. Human Approval Enforcement / Property Isolation** | `EVAL-23` | `POLICY_GUARDRAIL` | Property Viewer is scoped to `PROP-BER`; access to `PROP-MUC` is denied. |

## 3. Live Dashboard Metrics

The Evaluation Center computes 7 executive quality indicators:
1. **Financial Calculation Accuracy (%)**
2. **Root Cause Accuracy (%)**
3. **Evidence Traceability (%)**
4. **Recommendation Quality (%)**
5. **Agent Execution Success (%)**
6. **Human Approval Rate (%)** *(derived live from management decisions in `DecisionGovernanceStore`)*
7. **Forecast vs. Actual Accuracy (%)** *(derived live from closed initiatives with verified post-implementation ledger data)*
