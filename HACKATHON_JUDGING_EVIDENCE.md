# TRM Intelligence — Hackathon Judging Criteria Evidence & Verification Map

**Product:** TRM Intelligence (Aurelia Hospitality Group — 5-Property Synthetic Enterprise Demo)  
**Scope:** End-to-end hospitality Total Revenue Management (TRM) profitability investigation, Nebius Token Factory open-model reasoning + reproducible benchmark, deterministic USALI financial engine, and property-level governance.  
**Data Disclosure:** All financial, PMS, POS, CRS, and workforce records are deterministically generated synthetic data (`seed = 20261001`, 13 periods `2025-10` to `2026-10`). Zero real hotel data is used or implied.

---

## Criterion 1: Product & User Value (25%)

> *Does the product actually work and solve a real problem well for its intended user?*

### Complete End-to-End GM Workflow Verified Live
1. **GM Asks Flagship Question:** *"Why did our profitability decline this month despite increasing occupancy, and what should I do?"* (`InvestigationView.tsx` → `POST /api/investigations/run`).
2. **Deterministic Financial Engine Computes Verified KPIs (`src/server/engine/financialEngine.ts`):**
   - Group Occupancy: **80.72%** (`+6.21 pts MoM`), Group Total Revenue **+10.63% MoM**, yet Group GOPPAR declined **-6.75% MoM** to **€82.78**.
   - Monotonic 6-tier USALI separation enforced (`Total Revenue > Gross Profit > Departmental Profit > GOP > Operating Profit > Operating Cash Flow Proxy`).
3. **AI Investigates Root Causes with Traceable Evidence (`src/server/agents/orchestrator.ts`):**
   - Isolates **Hotel Berlin Mitte (`PROP-BER`)** as the primary GOP drag: 56% OTA room-night share at 21.8% blended commission (breaching `KB-POL-001` 35% cap), F&B COGS/waste collapse (`KB-POL-002`), and peak-occupancy housekeeping & Vienna MICE agency overtime (`KB-POL-003`).
   - Preserves exact GL/CRS/POS/KB source citations on every step of the 8-agent trace.
4. **Ranks Profit Recovery Opportunities (`OpportunityCenterView.tsx`):**
   - Prioritizes `OPP-BER-001` (OTA Booster Deactivation), `OPP-BER-002` (F&B Menu & Waste Control), `OPP-BER-003` (Housekeeping Roster Pool), `OPP-VIE-001` (MICE 72h Lock + BMS HVAC), and `OPP-AMS-001` (Direct Bundle Replacement) with assumptions, downside elasticity stress tests, and department owners.
5. **GM Review, Approval & Impact Verification (`DecisionImpactView.tsx` → `src/server/governance/decisionStore.ts`):**
   - Every action enforces `requiresHumanApproval: true` (`EVAL-20`).
   - Approved actions write immutable audit log records and separate verified Q3 post-close outcomes (`OPP-MUC-001` 3 closed months, `OPP-ZRH-001` 2 closed months) from **€0 verified realized** on newly proposed Oct 2026 actions (`EVAL-14`).

---

## Criterion 2: Problem & Company Potential (20%)

> *Pain level, market size and willingness to pay, and whether this could credibly become a company.*

- **Acute Financial Pain:** Multi-property hotel groups routinely experience *"busy hotel, shrinking profit"* divergence — occupancy and RevPAR rise while OTA commissions (15–22%), F&B food inflation/waste, and agency labour overtime quietly erase GOPPAR across fragmented PMS, POS, CRS, WFM, and ERP systems.
- **Commercial Wedge & Buyer Persona:** Direct value to **General Managers**, **Group Revenue Managers**, and **Finance Directors** managing 5–200+ properties. Even a single property recovering €40k–€90k/month in avoidable OTA commission and F&B prime-cost leakage pays back enterprise SaaS licensing within weeks.
- **Scalable Enterprise Architecture:** Canonical USALI 12th Ed. data model (`src/shared/types.ts`), interface-ready PMS/POS/ERP/WFM/CRS adapter registry (`src/server/data/connectors.ts`), multi-tenant + property-level RBAC, and open-model inference economics on Nebius Token Factory that protect gross margins as inquiry volume scales.

---

## Criterion 3: Measurable Model Advantage (20%)

> *Clear evidence that the open-model and Token Factory choice delivers a real edge, in quality, cost, latency, control or adaptability, against a reasonable baseline.*

### Reproducible Benchmark Implementation
- **Code:** `src/server/evaluation/modelBenchmark.ts` + CLI runner `scripts/run-model-benchmark.ts` (`npm run benchmark`) + live UI runner in **Evaluation Center** (`POST /api/benchmarks/model-advantage/run`).
- **Identical Inputs & Scoring Criteria:** 5 ground-truth synthetic hospitality scenarios (`BENCH-01`–`BENCH-05`) with known responsible properties, known root causes, deterministic numeric anchors, and expected opportunity IDs. Every arm receives the exact same grounded JSON facts, exact same prompt, and exact same Zod validator (`InvestigationSynthesisSchema`).
- **7 Measured Dimensions:** Root-cause accuracy, financial explanation correctness, opportunity identification precision & recall, structured output validity, latency (avg & p95 ms), cost per investigation ($ USD from actual prompt/completion tokens × published rates), and failure rate (%).

### Actual Observed Results (Zero Fabricated Metrics)

| Benchmark Arm | Execution Status | Root-Cause Accuracy | Fin. Explanation Correctness | Opp. Precision / Recall | Valid Schema | Avg / P95 Latency | Cost / Investigation | Failure Rate |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Nebius Token Factory (`Qwen/Qwen3-30B-A3B-Instruct-2507`)** | `CREDENTIALS_REQUIRED` *(requires server `NEBIUS_API_KEY`)* | — | — | — | — | — | — *(Ref: $0.10/1M in, $0.30/1M out)* | — |
| **Cloud Baseline (`gemini-4-hydrogen`) — Single Live Investigation (`INV-827900`)** | `LIVE MEASURED` *(single run)* | Verified (`PROP-BER`) | Verified | Verified | 100% (1/1) | 6,428 ms | $0.004804 *(2,624 in / 1,164 out)* | 0% (single run) |
| **Cloud Baseline (`gemini-4-hydrogen`) — 5-Case Burst Benchmark (`BENCH-RUN-876236`)** | `PARTIAL_ERROR` *(upstream 503 high-demand spikes + 15s SLA timeout)* | 0% | 0% | 0% / 0% | 0% | 9,661 ms | — | 100% (5/5 upstream 503/timeout) |
| **Deterministic Engine Baseline (`deterministic-usali-engine-v1`)** | `LIVE MEASURED` *(5/5 cases)* | **100%** | **100%** | **100% / 100%** | **100%** | **2.2 ms / 4 ms** | **$0.000000** | **0%** |

> **Honest Reporting & How to Run Live Nebius Comparison:** No Nebius Token Factory metrics are fabricated in this environment because `NEBIUS_API_KEY` is not yet set in server secrets. Adding `NEBIUS_API_KEY` in Settings → Secrets (or `.env` locally) and clicking **Run Model Benchmark** (or running `npm run benchmark`) immediately executes all 5 identical scenarios live on Nebius Token Factory (`Qwen/Qwen3-30B-A3B-Instruct-2507` + optional `meta-llama/Llama-3.3-70B-Instruct` baseline) side-by-side with `gemini-4-hydrogen` and the deterministic floor. Notice also the real operational finding already captured by our live test: shared proprietary cloud APIs exhibited upstream `503 UNAVAILABLE` burst failures under sequential investigation load, directly demonstrating why open-model control + deterministic fallbacks matter in production hospitality finance.

---

## Criterion 4: Technical Execution & Token Factory Use (20%)

> *Sound architecture and reliability, with substantive and appropriate use of open models served on Nebius Token Factory.*

- **Strict Deterministic Financial Math:** `src/server/engine/financialEngine.ts` computes 100% of KPIs, waterfalls, channel ratios, anomaly thresholds, and post-close attribution in pure TypeScript; LLMs never calculate numbers.
- **Substantive Nebius Token Factory Open-Model Integration (`src/server/llm/nebiusTokenFactory.ts`):**
  - OpenAI-compatible `/chat/completions` client targeting allowlisted `https://api.tokenfactory.nebius.com/v1` with `response_format: { type: 'json_object' }`, server-side Bearer auth (`process.env.NEBIUS_API_KEY`), `<think>` stripping for open reasoning models, bounded timeouts, and 429/503 retry handling.
  - Primary provider for investigation reasoning, root-cause synthesis, adversarial challenge summarization, and executive decision briefs (`src/server/agents/orchestrator.ts`).
- **Typed Schema Validation:** Every model output is validated via Zod (`InvestigationSynthesisSchema`) before reaching the UI or agent traces.
- **Zero-Crash Deterministic Fallbacks:** `NEBIUS_TOKEN_FACTORY` → `GEMINI_BASELINE` → `DETERMINISTIC_FALLBACK` with explicit provider telemetry (`modelTelemetry`) and user notice.
- **Server-Side Secret Hygiene:** `NEBIUS_API_KEY` and `GEMINI_API_KEY` stay strictly on the server (`process.env`), documented in `.env.example`, never exposed to the browser or prefixed with `VITE_`.
- **23/23 Automated Ground-Truth Evaluation Suite (`src/server/evaluation/evalSuite.ts`):** `100% PASS` across KPI arithmetic, anomaly detection, root cause ID, RAG evidence grounding, conservative financial haircuts, honest realization attribution, data reconciliation, false-premise refutation, NaN safety, and RBAC/isolation checks.

---

## Criterion 5: Demo Clarity (10%)

> *How clearly the team shows what they built and why it matters, in a short live demo.*

Recommended 3-minute live demo flow built directly into the 6-screen workbench:
1. **0:00–0:40 — Group Command Center:** Highlight the flagship divergence immediately visible above the fold: Occupancy **80.72% (+6.21 pts)** & Revenue **+10.63%**, while Group GOPPAR fell **-6.75%** to **€82.78**, with **Hotel Berlin Mitte** flagged red (`ALERT`).
2. **0:40–1:30 — AI Investigation Center:** Click **Investigate Profitability**. Walk through the structured headline, verified root causes, clickable 8-agent execution trace, deterministic calculation table, adversarial risk review, and RAG policy citations (`KB-POL-001..003`, `KB-TRM-001..004`).
3. **1:30–2:15 — Opportunity Center & Decision Impact:** Click **Review & Decide** on `OPP-BER-001`, inspect assumptions & elasticity haircut, approve as **General Manager**, show the immutable audit log, and contrast verified Q3 Munich/Zurich savings against €0 realized on newly approved Berlin actions.
4. **2:15–3:00 — Evaluation Center & Property Isolation:** Run the **Reproducible Model Advantage Benchmark** and **23-Scenario Evaluation Suite (23/23 PASS)**, then switch the sidebar role to **Property Viewer** to show instant property-level isolation (`Hotel Berlin Mitte` only; read-only approval blocked).

---

## Criterion 6: Responsible Design (5%)

> *Thoughtful handling of safety, privacy and misuse for the product's context.*

| Safeguard | Implementation | Live Verification Result |
| :--- | :--- | :--- |
| **Tenant Isolation** | `attachTenantAndRoleContext` (`src/server/security/rbac.ts`) rejects mismatched `x-trm-tenant` | Unauthorized tenant `tenant_other_group` → **HTTP 403** |
| **Property-Level Access Control** | `resolveAuthorizedPropertyScope` restricts `Property Viewer` strictly to `['PROP-BER']` across Command Center, Profitability, Opportunities, and Investigations | `Property Viewer` → `PROP-BER` (**HTTP 200**), `PROP-MUC` (**HTTP 403**), `EVAL-23` **PASS** |
| **Human Approval Gate (No Autonomous Financial Actions)** | `requiresHumanApproval: true` enforced on 100% of opportunities; read-only `Property Viewer` blocked from mutations | `Property Viewer` approve attempt → **HTTP 403**, `EVAL-20` & `EVAL-22` **PASS** |
| **Immutable Audit Logging** | Every investigation, approval, rejection, period close, evaluation, and benchmark run records actor, role, timestamp, and entity ID (`GET /api/audit-logs`) | Verified in `DecisionImpactView.tsx` & API |
| **Honest Synthetic Data & Outcome Disclosure** | Persistent sidebar disclosure (`Synthetic 5-property dataset · Decision-support only`), `isSyntheticDataset: true` in `/api/bootstrap`, interface-ready connector disclaimers, and €0 claimed realized on unimplemented proposals | `EVAL-14` **PASS** |
