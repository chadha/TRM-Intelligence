# Architecture Blueprint — TRM Intelligence

## 1. Architectural Philosophy

TRM Intelligence separates **authoritative financial computation** from **probabilistic AI reasoning**:

1. **Data & Lineage Layer (`src/server/data/`)** — Reproducible seeded synthetic dataset generator representing 5 European hotels across 13 monthly periods with automated schema, duplicate, and ledger-reconciliation checks. Future-ready PMS/POS/ERP/WFM/CRS adapter contracts live in `connectors.ts`.
2. **Deterministic Financial Intelligence Engine (`src/server/engine/financialEngine.ts`)** — Computes all USALI hospitality KPIs, P&L waterfalls, channel mixes, F&B unit economics, MoM/YoY comparisons, and rule-based anomalies in deterministic TypeScript with cent-level monetary precision. LLMs never perform or overwrite core financial arithmetic.
3. **Structured Knowledge & RAG Layer (`src/server/rag/knowledgeBase.ts`)** — Separates operating policies (`POLICY_RULE`), USALI KPI standards (`FORMULA_STANDARD`), historical investigations (`HISTORICAL_FACT`), and approved management decisions (`MANAGEMENT_DECISION`).
4. **Multi-Agent Orchestration Layer (`src/server/agents/orchestrator.ts`)** — Typed 8-agent StateGraph pipeline with controlled read-only tool invocation, structured handoffs, adversarial risk review, and server-side Qwen (`Qwen/Qwen3-30B-A3B-Instruct-2507`) structured JSON synthesis via Nebius Token Factory, with Gemini (`gemini-4-hydrogen`) available only as a secondary fallback when Nebius is unavailable or fails.
5. **Governance, RBAC & Audit Layer (`src/server/governance/decisionStore.ts`, `src/server/security/rbac.ts`)** — Enforces tenant isolation (`tenant_aurelia_group`), role permissions, mandatory human approval gates, honest realized-impact accounting, and append-only in-memory audit logging.
6. **Evaluation Harness (`src/server/evaluation/evalSuite.ts`)** — 23 ground-truth test scenarios verifying deterministic arithmetic, anomaly detection, root-cause accuracy, evidence traceability, adversarial resistance, missing-data safety, and RBAC enforcement.
7. **Executive Frontend (`src/App.tsx`, `src/client/components/*`)** — Desktop-first React 19 + TypeScript + Tailwind CSS v4 + Recharts workspace exposing all 6 enterprise screens.

---

## 2. Runtime Stack Selection & Documented Trade-Offs

The build brief noted a preferred stack of React/TypeScript + Python FastAPI + PostgreSQL + LangGraph + Gemini API, with explicit instruction to *"select a practical alternative and document the trade-off"* if the runtime environment differs.

| Layer | Preferred Brief Direction | Implemented Runtime Choice | Rationale & Trade-Off |
| :--- | :--- | :--- | :--- |
| **Frontend** | React + TypeScript | React 19 + TypeScript + Vite + Tailwind v4 + Recharts | Runs natively in AI Studio Build with fast bundling and strict shared types. |
| **Backend API** | Python FastAPI | Express + TypeScript (`server.ts` via `tsx`) | The AI Studio Build container provides a Node.js/TypeScript runtime on port 3000 without a separate Python microservice process. Express + TypeScript eliminates cross-language drift and shares canonical interfaces (`src/shared/types.ts`) directly between backend and frontend. |
| **Data & Calculations** | PostgreSQL + SQL | Relational TypeScript Canonical Tables + Deterministic Engine | Provides instant, zero-configuration, reproducible execution with exact cent-precision rounding and 5 automated reconciliation checks. Schema mirrors PostgreSQL relational tables (`DOMAIN_MODEL.md`) so migration to PostgreSQL/Drizzle requires only swapping the repository layer. |
| **Agent Orchestration** | LangGraph (Python) | Typed 8-Node StateGraph Pipeline in TypeScript | Preserves LangGraph's exact architectural invariants — explicit agent state, typed contracts, sequential/conditional handoffs, controlled read-only tools, deterministic fallback, and human-in-the-loop approval gates — natively in Node.js. |
| **LLM Reasoning** | Gemini API (original brief) | Nebius Token Factory (`Qwen/Qwen3-30B-A3B-Instruct-2507`) primary; Gemini (`gemini-4-hydrogen`) secondary fallback | Primary reasoning executes server-side through Nebius using `NEBIUS_API_KEY`; Gemini is attempted only when Nebius is unavailable or fails. Deterministic synthesis remains the final fallback. |

---

## 3. Data Flow (Flagship Investigation)

```
Executive Prompt (Browser)
  -> POST /api/investigations/run (Zod Validation + Tenant/RBAC Middleware)
  -> 1. TRM Supervisor (Scope + RAG Policy Retrieval)
  -> 2. Revenue Analyst (Engine: KPIs + CRS Channel Commissions)
  -> 3. Profitability Analyst (Engine: Property Comparison + USALI P&L)
  -> 4. Root Cause Investigator (Engine: Anomalies + POS Outlet Waste)
  -> 5. Opportunity Analyst (Governance Store: Ranked Recovery Opportunities)
  -> 6. Risk & Challenge Analyst (Adversarial Downside Elasticity Stress Test)
  -> 7. Decision Analyst (Qwen structured synthesis on Nebius Token Factory; Gemini secondary fallback)
  -> 8. Impact Evaluator (Audit Observed Q3 Closes vs Pending €0 Proposals)
  -> Append-Only In-Memory Audit Entry + JSON Response -> AI Investigation Center UI
```

---

## 4. Known Prototype Limitations

- Persistence for newly approved decisions and synthetic period closes is in-memory per server process lifecycle; restarting the server resets to the seeded baseline state (which includes the 2 historically measured Q3 cohorts).
- Role selection uses demo session headers (`x-trm-role`, `x-trm-actor`) so reviewers can interactively verify RBAC enforcement without external IdP setup; production requires verified OIDC/SSO JWT validation.
- Live PMS/POS/ERP ingestion pipelines are represented by typed adapter interfaces rather than live vendor API connections.
