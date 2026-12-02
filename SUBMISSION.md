# TRM Intelligence — Hackathon Submission Package

**Team:** `team_SoloSpark`  
**Product:** TRM Intelligence — Total Revenue Management & Profit Intelligence Platform for Multi-Property Hotel Groups  
**Primary User:** Hotel General Manager (GM) (secondary: Group Revenue Manager, Finance Director)  
**Target Customer:** Multi-property hospitality groups operating full-service hotels (Rooms, F&B, Bars & Room Service, Meetings & Events, Spa & Wellness, Ancillary Services)

---

## 1. Executive Summary (Problem-First)

Multi-property hotel groups face a silent profitability trap: **top-line occupancy and revenue can rise while operating profit falls.**

Across a hotel portfolio, operational and financial data are fragmented across PMS (rooms), POS (restaurants & bars), channel managers/OTAs (distribution commissions), payroll rosters (agency overtime), and property accounting ledgers (USALI P&L). When a General Manager sees occupancy jump +6.21 points month-over-month and total revenue grow +10.63%, yet Gross Operating Profit per Available Room (**GOPPAR**) drops **-6.75%** (down to €82.78 vs. €94.41 budget), answering *"Where are we losing profit, why is it happening, and what should I approve Monday morning?"* can require manual spreadsheet reconciliation across finance, F&B, and revenue teams, particularly during monthly close and when trading performance diverges. The exact time-to-diagnosis and willingness to pay are customer-discovery hypotheses to validate with hotel groups.

**TRM Intelligence** turns fragmented hospitality ledger and operational data into **explainable, prioritized, and measurable financial decisions** with a measured mean inference latency of 14.38 seconds across five synthetic benchmark scenarios (p95: 15.67 seconds). This is a prototype benchmark result, not a production latency SLA.

It answers the six executive questions every General Manager needs:
1. **Where are we losing profitability?** (Pinpoints Hotel Berlin Mitte `PROP-BER` and departmental margin erosion across 5 properties)
2. **Why is it happening?** (Connects OTA commission spikes, F&B kitchen waste & agency labour overtime, MICE utility/catering overruns, and housekeeping overtime)
3. **Which revenue streams or properties are underperforming?** (USALI departmental P&L breakdown across Rooms, F&B, Bars, M&E, Spa, and Other Services)
4. **What opportunities can recover profit?** (Ranks 5 active recovery actions totaling **€167,409/month** in synthetic scenario-estimated opportunity potential (not customer-validated forecasts or guaranteed savings))
5. **What should management do next?** (Executive Decision Brief with adversarial risk challenge, implementation owner, and explicit **Approve / Modify / Defer / Reject** human-in-the-loop workflow)
6. **Did the recommended action actually improve financial performance?** (Closed-loop post-period-close ledger verification comparing forecast vs. observed realized profit—e.g., `OPP-MUC-001` showing an observed post-implementation baseline variance of **€34,614.43** over 3 closed months vs. a €34,500 forecast (`+0.33%`); this before/after comparison is not causal attribution)

TRM Intelligence is strictly a **decision-support platform**, never an autonomous system authorized to change rates, rosters, or budgets without explicit executive approval.

---

## 2. How It Works (Architecture & Separation of Concerns)

TRM Intelligence enforces a strict architectural boundary inspired by financial-grade AI engineering:

- **Deterministic USALI Financial Engine (`src/server/engine/financialEngine.ts`)**: All hospitality accounting math—Occupancy, ADR, RevPAR, TRevPAR, NRevPAR, GOPPAR, Departmental Profit, GOP, Operating Profit, Labour Cost Ratio, Distribution Cost Ratio, MoM/YoY/Budget variances, and statistical anomaly detection—is calculated deterministically in TypeScript. **No LLM is ever trusted to compute accounting metrics.**
- **Open-Weight Reasoning via Nebius Token Factory (`src/server/llm/nebiusTokenFactory.ts`)**: Once the deterministic engine produces verified KPIs, anomalies, departmental ledgers, and retrieved Total Revenue Management (TRM) policy documents (RAG), the platform invokes **`Qwen/Qwen3-30B-A3B-Instruct-2507`** on **Nebius Token Factory** (server-side API key only) to execute multi-angle root-cause synthesis, adversarial risk challenge, evidence citation mapping, and executive decision brief generation—strictly validated against a typed Zod schema (`InvestigationSynthesisSchema`).
- **Structured 8-Agent Investigation Pipeline (`src/server/agents/orchestrator.ts`)**: Produces an auditable trace across Supervisor, Data Validation, Financial Metrics, Revenue & Mix, Cost & Labour, Root-Cause & Adversarial Challenge, Opportunity & Action Planning, and Executive Synthesis stages.
- **Deterministic Fallback**: If an external inference provider times out, hits rate limits, or fails schema validation, the platform falls back seamlessly to its verified deterministic narrative synthesizer—providing a deterministic response path when inference is unavailable; this is not a claim of production uptime or zero downtime.
- **Enterprise Governance & Security (`src/server/security/rbac.ts`, `src/server/governance/decisionStore.ts`)**: Enforces tenant isolation (`x-trm-tenant`), property-level access control (`Property Viewer` restricted to `PROP-BER` only, HTTP `403` on other properties and all mutation routes), mandatory human approval for actions, append-only in-memory audit logging, and explicit synthetic dataset disclosure (`seed=20261001`).

---

## 3. Measurable Model Advantage (Verified Live Benchmark)

In our reproducible 5-scenario ground-truth benchmark (`BENCH-RUN-500528`, deterministic seed `20261001`, identical grounded prompts and strict Zod validation across all arms), **`Qwen/Qwen3-30B-A3B-Instruct-2507` on Nebius Token Factory** outperformed both a larger open model on Nebius (`openai/gpt-oss-120b`) and a closed cloud API baseline (`gemini-4-hydrogen`) on root-cause reliability and unit economics:

| Model / Arm | Root-Cause Acc. | Financial Expl. | Evidence Cov. | Opp. Precision | Opp. Recall | Schema Valid | Avg Latency | Cost / Investigation | Failure Rate |
|---|---|---|---|---|---|---|---|---|---|
| **Nebius Primary (`Qwen/Qwen3-30B-A3B-Instruct-2507`)** | **100%** | **100%** | **100%** | **100%** | **89.33%** | **100%** | 14,382 ms | **$0.000539** | **0%** |
| Nebius Open Baseline (`openai/gpt-oss-120b`) | 60% | 100% | 100% | 100% | 100% | 100% | 12,127 ms | $0.001375 | 0% |
| Closed Cloud Baseline (`gemini-4-hydrogen`) | 1/1 completed case: 100%* | 1/1 completed case: 100%* | 1/1 completed case: 100%* | 1/1 completed case: 100%* | 1/1 completed case: 100%* | 1/1 completed case: 100%* | 9,592 ms on completed call | $0.003625† | 80%* |
| Deterministic Engine Floor (No LLM) | N/A | N/A | N/A | N/A | N/A | 100% schema-valid fallback | 1.6 ms | $0.000000 | 0% |

*\*The closed Gemini baseline completed only 1 of 5 cases; that single completed case scored 100% on the measured quality metrics. Four calls failed (one upstream HTTP 503 and three HTTP 429 free-tier quota errors). The displayed quality result is therefore 1/1 completed case, not a reliable five-case model-quality estimate. †The one successful call cost **$0.003625**; this is a single-call cost observation, not a robust comparative cost estimate.*

See [`MODEL_BENCHMARK.md`](./MODEL_BENCHMARK.md) and [`MODEL_USAGE.md`](./MODEL_USAGE.md) for complete case-by-case results and reproduction commands.

---

## 4. Judging Criteria Traceability Matrix

| Judging Criterion (Weight) | Verified Evidence in TRM Intelligence |
|---|---|
| **1. Product Value (25%)** | Complete end-to-end GM profitability workflow: Executive Command Center (`Occ 80.72% +6.21 pts`, `Rev +10.63%`, `GOPPAR €82.78 -6.75%`) → AI Investigation with ledger/RAG citations → Ranked synthetic scenario-estimated Opportunities (`€167.4k/mo`) → GM Approval (`OPP-BER-001`) → Post-close observed financial variance comparison (`OPP-MUC-001`, `OPP-ZRH-001`, plus live post-close recording). |
| **2. Problem & Company Potential (20%)** | Our target-customer hypothesis is that multi-property hotels struggle with fragmented PMS/POS/OTA/payroll data and "occupancy up, GOPPAR down" margin leaks. Built on USALI hospitality accounting standards and Total Revenue Management (TRevPAR / NRevPAR / GOPPAR) value drivers for B2B SaaS expansion across regional and global hotel chains. |
| **3. Measurable Model Advantage (20%)** | Reproducible 4-arm, 8-metric benchmark (`BENCH-RUN-500528`) run live via API and CLI (`npm run benchmark`). In this five-case synthetic test set, Qwen passed **5/5 root-cause cases**, **100% schema validity**, and had **0% request failures**, **2.55x lower cost** vs. `openai/gpt-oss-120b`, and a lower observed cost on the single successful Gemini call (not a statistically robust cost comparison)—with full honesty about trade-offs (14.4s latency, 89.33% vs. 100% recall). |
| **4. Technical Execution & Token Factory (20%)** | Deterministic TypeScript USALI financial engine (`23/23` deterministic evals passing = `100%`), server-side Nebius Token Factory OpenAI-compatible client with live `/v1/models` resolution, strict Zod schema validation, evidence provenance, zero exposed frontend API keys, and deterministic fallback. |
| **5. Demo Clarity (10%)** | Preloaded synthetic 5-property hotel group (Aurelia Hospitality Group, 13 months `2025-10`–`2026-10`), zero-login role switcher, 1-click flagship GM question, and predictable 90-second live demo path documented in [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md). |
| **6. Responsible Design (5%)** | Prominent synthetic data banner (`seed=20261001`), enforced property-level RBAC (`Property Viewer` sees `PROP-BER` only, `403` on `PROP-MUC` and all approval mutations), tenant isolation (`403` on cross-tenant header), mandatory human approval gate, and append-only in-memory audit log (resets on server restart). See [`RESPONSIBLE_AI.md`](./RESPONSIBLE_AI.md). |

---

## 5. Companion Submission Documents

- [`MODEL_USAGE.md`](./MODEL_USAGE.md) — Exact Nebius Token Factory open models, roles, closed-model baseline role, and server-side configuration.
- [`MODEL_BENCHMARK.md`](./MODEL_BENCHMARK.md) — Full reproducible benchmark methodology, 8-metric comparison, and per-case results from `BENCH-RUN-500528`.
- [`RESPONSIBLE_AI.md`](./RESPONSIBLE_AI.md) — Data governance, RBAC isolation, deterministic math safeguards, human-in-the-loop controls, and synthetic data disclosure.
- [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md) — Step-by-step 90-second live demonstration script with exact KPIs and fallback contingencies.
- [`PITCH_DECK_OUTLINE.md`](./PITCH_DECK_OUTLINE.md) — 5-minute executive pitch deck structure mapped to all 6 judging criteria.
- [`DEPLOYMENT.md`](./DEPLOYMENT.md) — Hosted URL status, public publish instructions, demo roles, and environment configuration.


## Benchmark and impact-claim limitations

The model benchmark contains five deterministic synthetic scenarios. The reported 100% Qwen root-cause accuracy means 5/5 cases passed this specific test set; it is not a claim of general model accuracy. The Gemini arm completed only one case, so its successful-case quality and cost must not be interpreted as a stable comparative estimate. The deterministic synthesizer is a non-LLM safety fallback, not an equivalent competing reasoning model; its reasoning-quality metrics are not comparable. Historical opportunity outcomes are observed before/after ledger comparisons; they do not establish that the intervention alone caused the measured change.
