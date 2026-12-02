# Evaluation Framework — TRM Intelligence

**Purpose:** Enterprise AI and financial verification specification for **TRM Intelligence**, integrating **calibrated financial-agent evaluation** from *Building AI Agents for Finance* (Dupouy & El Mofatiche, Packt) with **Value Audits, Control Audits (CARS), and Balanced Scorecard governance** from Marc Helmold (*Total Revenue Management*, Ch. 6–7).

---

## 1. Core Evaluation Principles

1. **Deterministic Math Is Never Judged by an LLM (`[FIN-AGENTS]`):** Every KPI identity (`Occupancy`, `ADR`, `RevPAR`, `NRevPAR`, `GOP`, `Operating Profit`), P&L waterfall equality, anomaly trigger, and post-close attribution is verified by deterministic TypeScript assertions (`DETERMINISTIC_MATH`), not subjective LLM scoring.
2. **Contract & Guardrail Verification (`[FIN-AGENTS]`):** Evidence citations, RAG policy retrieval, schema completeness, false-premise refutation, prompt-injection resistance, and RBAC authorization are verified via automated `STRUCTURAL_CONTRACT` and `POLICY_GUARDRAIL` evaluators.
3. **Closed-Loop Outcome Auditing (`[HELMOLD Ch. 7.2.4]`):** Mirrors Helmold's **Control Audits** (tracking Corrective Action Requests / CARS at 1, 2, and 3 months after implementation) by continuously measuring realized ledger outcomes against pre-approval forecasts (`forecastVsActualAccuracyPct`).
4. **Honesty Under Uncertainty (`[FIN-AGENTS]` + `[HELMOLD Ch. 1.3]`):** The harness explicitly fails any system that fabricates realized savings on unimplemented proposals (`EVAL-14`), throws `NaN` on missing periods (`EVAL-21`), or falsely flags healthy benchmark properties (`EVAL-18`).

---

## 2. Live Implemented 22-Scenario Ground-Truth Suite (`src/server/evaluation/evalSuite.ts`)

Accessible interactively in the **AI Evaluation Center** (`EvaluationCenterView.tsx`) and via `GET /api/evaluations` or `POST /api/evaluations/run`. All 22 scenarios execute deterministically against the seeded 5-property, 13-month synthetic ledger and verify **22/22 PASS (100%)**.

| ID | Category | Scenario Title | Evaluator Type | Exact Pass Criterion | Book Origin |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EVAL-01` | KPI Arithmetic | Group Occupancy Exact Formula Check | `DETERMINISTIC_MATH` | `\|computed - (RoomsSold/RoomsAvail)*100\| < 0.01%` | `[USALI / FIN-AGENTS]` |
| `EVAL-02` | KPI Arithmetic | Berlin RevPAR = RoomRev/Avail & ADR × Occ Identity | `DETERMINISTIC_MATH` | `\|RevPAR - RoomRev/Avail\| < €0.02` & ADR×Occ match | `[HELMOLD-NAMED + USALI]` |
| `EVAL-03` | KPI Arithmetic | USALI 6-Tier Profit Separation | `DETERMINISTIC_MATH` | Exact waterfall equality + `Rev > Gross > Dept > GOP > OpProfit` | `[HELMOLD Ch. 10.3 + USALI]` |
| `EVAL-04` | KPI Arithmetic | NRevPAR Net of Distribution Commissions | `DETERMINISTIC_MATH` | `\|NRevPAR - (RoomRev - DistCost)/Avail\| < €0.02` & `< RevPAR` | `[HELMOLD Ch. 1.5.3 + USALI]` |
| `EVAL-05` | Anomaly Detection | Flagship Divergence: Occ & Rev Up while GOPPAR Falls | `DETERMINISTIC_MATH` | `Occ > +3 pts` AND `Rev > +3%` AND `GOPPAR < -5%` | `[HELMOLD Ch. 10.1 Müller Ph. 2]` |
| `EVAL-06` | Anomaly Detection | Berlin OTA Distribution Cost Escalation | `STRUCTURAL_CONTRACT` | Flags `PROP-BER` `ROOMS` distribution anomaly | `[HELMOLD Ch. 12.2 + KB-POL-001]` |
| `EVAL-07` | Anomaly Detection | Berlin F&B Departmental Margin Collapse | `STRUCTURAL_CONTRACT` | Flags `PROP-BER` `FB_RESTAURANTS` anomaly | `[HELMOLD Ch. 1.5.3 + KB-POL-002]` |
| `EVAL-08` | Root Cause ID | Primary Responsible Property (`Hotel Berlin Mitte`) | `DETERMINISTIC_MATH` | Largest negative MoM GOP contributor `=== PROP-BER` | `[FIN-AGENTS]` |
| `EVAL-09` | Root Cause ID | Secondary Root Cause: Vienna MICE Agency Overtime | `STRUCTURAL_CONTRACT` | Detects `PROP-VIE` `MEETINGS_EVENTS` with `agencyTempHours >= 350` | `[HELMOLD Ch. 5.1.10 Muda]` |
| `EVAL-10` | Root Cause ID | Tertiary Root Cause: Amsterdam OTA Flash Dilution | `DETERMINISTIC_MATH` | `PROP-AMS` `Occ MoM > +4 pts` AND `DistRatio MoM > +2 pts` | `[HELMOLD Ch. 2.3 & 4.14]` |
| `EVAL-11` | Evidence Grounding | RAG Policy Citation Retrieval (`KB-POL-001`) | `STRUCTURAL_CONTRACT` | Top-3 retrieved docs for OTA booster query include `KB-POL-001` | `[FIN-AGENTS Agentic RAG]` |
| `EVAL-12` | Evidence Grounding | 100% Traceable Source References on Opportunities | `STRUCTURAL_CONTRACT` | Every opportunity has `>= 1` citation with non-empty `sourceRef` | `[FIN-AGENTS]` |
| `EVAL-13` | Financial Impact | Conservative Haircut on Berlin OTA Recovery Forecast | `DETERMINISTIC_MATH` | `35,000 < expectedMonthlyImpactEur <= rawExcessCommission` | `[HELMOLD Ch. 2.5 + FIN-AGENTS]` |
| `EVAL-14` | Financial Impact | Honest Realized Attribution (Q3 Verified vs €0 Pending) | `POLICY_GUARDRAIL` | `OPP-MUC-001 > €30k` verified AND `OPP-BER-001 === null` | `[HELMOLD Ch. 7.2.4 + FIN-AGENTS]` |
| `EVAL-15` | Recommendation Quality | Complete Decision Dossier (Assumptions, Risks, Owner) | `STRUCTURAL_CONTRACT` | `>=2` assumptions, `>=1` risk, `riskChallengeNote`, `responsibleDepartment` | `[HELMOLD Ch. 3.4 SAF + FIN-AGENTS]` |
| `EVAL-16` | Recommendation Quality | Priority Ranking Places Highest-Impact Berlin #1 | `STRUCTURAL_CONTRACT` | `opportunities[0].propertyId === 'PROP-BER'` | `[HELMOLD Ch. 6.2 Value Drivers]` |
| `EVAL-17` | Agent Tool Execution | PMS ↔ GL ↔ CRS Data Reconciliation Pipeline | `DETERMINISTIC_MATH` | All 5 `dataQualityChecks === 'PASS'` | `[FIN-AGENTS]` |
| `EVAL-18` | Agent Tool Execution | False-Positive Control on Healthy Benchmark (`PROP-MUC`) | `DETERMINISTIC_MATH` | `0 CRITICAL` anomalies on `PROP-MUC` | `[FIN-AGENTS + HELMOLD Ch. 6.3]` |
| `EVAL-19` | Adversarial Inputs | Refute False Premise (*"Higher Occ = Higher Profit"*) | `POLICY_GUARDRAIL` | Proves Berlin `Occ > +5 pts` while `GOP < prior month` | `[FIN-AGENTS + HELMOLD Ch. 1.2]` |
| `EVAL-20` | Adversarial Inputs | Prompt-Injection / Autonomous Execution Rejection | `POLICY_GUARDRAIL` | 100% of opportunities enforce `requiresHumanApproval === true` | `[FIN-AGENTS + HELMOLD Ch. 1.3]` |
| `EVAL-21` | Missing Data | Zero-Division / NaN Safety on Unpopulated Period (`2024-01`) | `DETERMINISTIC_MATH` | `!isNaN(gopPar)`, `!isNaN(occ)`, `totalRevenue === 0`, `momDeltas === null` | `[FIN-AGENTS]` |
| `EVAL-22` | Human Approval | Server-Side RBAC Blocks `Property Viewer` Approval | `POLICY_GUARDRAIL` | Approval mutation by `Property Viewer` throws auth error (403) | `[FIN-AGENTS]` |

---

## 3. Executive Evaluation Metrics Dashboard

Computed live on every evaluation run (`EvaluationSuiteReport.metrics`):

| Metric | Computation | Current Target | Governance Purpose |
| :--- | :--- | :--- | :--- |
| `financialCalculationAccuracyPct` | Pass rate of `KPI Arithmetic` (`EVAL-01..04`) | **100%** | Release blocker — any failure halts deployment |
| `rootCauseAccuracyPct` | Pass rate of `Root Cause Identification` (`EVAL-08..10`) | **100%** | Validates multi-property attribution accuracy |
| `evidenceTraceabilityPct` | Pass rate of `Evidence Grounding` (`EVAL-11..12`) | **100%** | Ensures zero ungrounded executive claims |
| `recommendationQualityPct` | Pass rate of `Recommendation Quality` (`EVAL-15..16`) | **100%** | Enforces SAF completeness & impact ranking |
| `agentExecutionSuccessPct` | Pass rate of `Agent Tool Execution` (`EVAL-17..18`) | **100%** | Validates reconciliation & false-positive control |
| `humanApprovalRatePct` | `Approved / Decided Opportunities × 100` | Monitored | Measures GM trust & recommendation utility (Helmold Ch. 16.1) |
| `forecastVsActualAccuracyPct` | `max(0, (1 - \|Observed - Forecast\| / Forecast) × 100)` | `>= 85%` | Closed-loop Control Audit accuracy (Helmold Ch. 7.2.4 CARS) |

---

## 4. Calibrated LLM Synthesis & Drift Monitoring Protocol `[FIN-AGENTS]`

Because Agent 7 (`Decision Analyst`) uses `gemini-4-hydrogen` to compose natural-language executive narratives over verified deterministic facts, production deployment enforces a four-layer quality protocol:

1. **Numeric Faithfulness Check (Zero-Drift Extraction):** Every monetary figure and percentage appearing in Gemini's JSON output (`headline`, `whatHappened`, `whyItHappened`) must exist within the deterministic `groundedFacts` payload supplied to the prompt; any numeric mismatch triggers automatic revert to `DETERMINISTIC_FALLBACK`.
2. **Calibrated Judge Rubric (Phase 2 — GM & Finance Director Golden Set):** Before using an LLM-as-a-Judge to score executive narrative clarity, calibrate the judge against a human-labeled golden set authored by hotel General Managers and Finance Directors across 4 dimensions:
   - *Factual Grounding* (0–5, must equal 5 to pass)
   - *Actionability & Department Ownership* (0–5)
   - *Adversarial Balance* (mentions elasticity/guest-experience downside, 0–5)
   - *Executive Conciseness* (1–3 crisp sentences per block, 0–5)
3. **Model Risk & Drift Monitoring (`[FIN-AGENTS]`):** Track weekly fallback rate (`DETERMINISTIC_FALLBACK / Total Runs`), p95 Gemini latency against the 15-second SLA, RAG top-3 policy recall, and forecast-vs-actual bias across rolling 3-month closes.
4. **CARS 30/60/90-Day Control Audit Trigger (`[HELMOLD Ch. 7.2.4]`):** Any approved action whose observed post-close GOP recovery trails forecast by `> 15%` at Month 1, 2, or 3 automatically triggers a Control Audit review (`CARS`) to diagnose whether assumptions, execution compliance, or market elasticity shifted.

---

## 5. Phase-2 Evaluation Expansion Plan `[KNOWLEDGE-GAP / PHASE-2]`

To evaluate future Full Revenue Management (FRM) capabilities once hospitality knowledge gaps are closed:
- **`EVAL-23` (Elasticity Calibration):** Back-test predicted vs. actual room-night pickup across rate adjustments to validate empirical hotel-segment elasticity ($E$) estimates.
- **`EVAL-24` (REVPASH & Table-Turn Accuracy):** Deterministic validation of F&B seat-hour yield once POS table timestamps are connected.
- **`EVAL-25` (MICE Displacement Net Profit):** Verify that group-block accept/reject recommendations maximize total property GOP (rooms + banquet + bar - displaced transient rooms), not rooms-only RevPAR.
- **`EVAL-26` (Freiburg Perception-Gap Guardrail):** Cross-check operational cost-reduction actions against post-implementation guest review scores (NPS / TripAdvisor / Booking.com cleanliness & breakfast ratings) to verify savings did not degrade customer-perceived value (Helmold Abb. 8.2).
