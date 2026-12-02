# Book-to-Product & Event Mapping — TRM Intelligence

This document explicitly distinguishes:
1. **Concepts extracted from *Building AI Agents for Finance*** (Hanane Dupouy & Fayssal El Mofatiche, Packt Publishing)
2. **Verified facts from *Accel AI Innovate: Berlin*** (BuilderBase / Accel 1-day sprint)
3. **Our own hospitality architectural recommendations** (clearly separated from source material)

No unverified event methodologies, sponsor criteria, or irrelevant trading/brokerage workflows were imported.

---

## 1. Mapping from *Building AI Agents for Finance* → TRM Intelligence

| Book Concept (*Building AI Agents for Finance*) | Adapted to Hospitality TRM (No Irrelevant Trading Workflows) | Concrete Product Component in Codebase |
| :--- | :--- | :--- |
| **Deterministic Financial Calculation vs. LLM Reasoning Boundary** | All hospitality USALI metrics (Occupancy, ADR, RevPAR, NRevPAR, TRevPAR, GOPPAR, Departmental Profit, GOP, Operating Profit) are computed deterministically in code, never invented by an LLM. | `src/server/engine/financialEngine.ts` |
| **Multi-Agent Institutional Role Decomposition** (mirroring research, risk, compliance, decision roles) | Replaced investment trading desks with 8 hospitality-native roles: TRM Supervisor, Revenue Analyst, Profitability Analyst, Root Cause Investigator, Opportunity Analyst, Risk & Challenge Analyst, Decision Analyst, and Impact Evaluator. | `src/server/agents/orchestrator.ts` & `AGENT_CONTRACTS.md` |
| **Adversarial Review / Evaluator-Optimizer Pattern** (Bull vs. Bear stress testing) | Translated into the **Risk and Challenge Analyst**, which stress-tests occupancy elasticity (-3.5 pt shoulder-night drop), guest breakfast satisfaction, and MICE contractual lead times before management sees a recommendation. | `adversarialChallenges` in `src/server/agents/orchestrator.ts` & `OpportunityCenterView.tsx` |
| **Agentic RAG & Structured Knowledge Separation** (contextual retrieval + separating structured data from unstructured docs) | Separated structured financial ledger facts from unstructured operating policies (`KB-POL-*`), USALI KPI specs (`KB-KPI-*`), historical investigations (`KB-HIST-*`), and approved management decisions (`KB-DEC-*`). | `src/server/rag/knowledgeBase.ts` |
| **Systematic Evaluation Harnesses & Calibrated Verification** (moving beyond subjective chat eyeballing) | Built a scriptable 22-scenario ground-truth evaluation harness covering 10 domains where deterministic assertions verify every financial formula and guardrail — never relying on an LLM judge alone for math. | `src/server/evaluation/evalSuite.ts` & `EvaluationCenterView.tsx` |
| **Observability, Tracing & Human-in-the-Loop Operationalization** | Full step-by-step execution trace with durations, tool invocations, citations, immutable audit logs, RBAC role checks, and mandatory General Manager approval gates before action execution. | `InvestigationView.tsx`, `DecisionImpactView.tsx`, `src/server/governance/decisionStore.ts` |

---

## 2. Verified Facts from *Accel AI Innovate: Berlin* Applied to Build Strategy

- **Verified Event Context:** *Accel AI Innovate: Berlin* is a one-day rapid AI builder sprint hosted on BuilderBase with Accel at Factory Berlin Mitte (fifth stop of Accel's European AI Innovate tour), emphasizing shipping a genuine working AI prototype from zero rather than slideware.
- **How This Shaped Delivery:** Prioritized a complete, working end-to-end vertical slice (reproducible dataset → deterministic engine → 8-agent investigation → GM approval → impact tracking → 22-scenario evaluation suite) demonstrable live in 3 minutes without manual database editing.
- **Boundary Maintained:** We did not fabricate any organizer rubrics, sponsor API dependencies, or unverified judging frameworks.

---

## 3. Our Own Hospitality Architectural Recommendations

The following product decisions are original recommendations created specifically for multi-property hotel groups:

1. **Strict 6-Tier USALI Accounting Waterfall:** Separating Net Revenue, Gross Profit, Departmental Profit, GOP, Operating Profit (after 4% FF&E reserve), and Operating Cash Flow Proxy so GMs and Finance Directors never misread top-line RevPAR growth as bottom-line profit health.
2. **Occupancy-vs-GOPPAR Divergence Trigger:** Automatic command-center surfacing when volume rises (+3 pts occupancy) while GOPPAR contracts (-5%+), immediately routing executives to channel-mix (NRevPAR vs RevPAR) and prime-cost (COGS + agency labour) diagnostics.
3. **Honest Post-Implementation Realization Gate:** Enforcing a strict €0 verified realized display on newly approved recommendations until a post-implementation monthly close exists, paired alongside verified Q3 historical cohorts (Munich & Zurich) to demonstrate closed-loop accountability honestly.
