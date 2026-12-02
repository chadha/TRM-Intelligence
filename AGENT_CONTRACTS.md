# Multi-Agent Contracts & Orchestration Spec — TRM Intelligence

TRM Intelligence orchestrates **8 specialized hospitality financial agents** inside `src/server/agents/orchestrator.ts`. Every agent has a single measurable responsibility, controlled read-only tool permissions, typed input/output contracts (`AgentStepTrace`), and explicit handoffs.

**Core Safety Invariant:** No agent has write access to financial ledgers or authoritative KPI formulas. The `FinancialIntelligenceEngine` remains the single source of truth.

---

## Agent Registry & Typed Contracts

| Step | Agent | Responsibility | Permitted Tools (Read-Only) | Output Artifact | Handoff Target |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **01** | **TRM Supervisor** | Parses the executive question, resolves target property & reporting period scope, and retrieves relevant policies/KPI standards. | `parse_intent_scope`, `rag_retrieve_policies` | Scope framing + RAG document IDs (`KB-*`) | Revenue Analyst |
| **02** | **Revenue Analyst** | Analyzes Occupancy, ADR, RevPAR, TRevPAR, NRevPAR, and CRS booking channel commission mix. | `engine.computeKPIs`, `engine.getChannelBreakdown` | Top-line growth vs. Net RevPAR erosion findings + channel citations | Profitability Analyst |
| **03** | **Profitability Analyst** | Evaluates USALI P&L tiers across all 5 properties and 6 departments to isolate GOP and margin contraction. | `engine.getPropertyComparison`, `engine.getDepartmentPerformance` | Property GOP attribution + departmental margin variance | Root Cause Investigator |
| **04** | **Root Cause Investigator** | Cross-references ledger anomalies, POS outlet COGS/waste, labour overtime/agency hours, and policy guardrails. | `engine.detectAnomalies`, `engine.getFBOutletBreakdown`, `rag_retrieve_policies` | Ranked evidence-backed root causes with ledger source refs | Opportunity Analyst |
| **05** | **Opportunity Analyst** | Quantifies and ranks profit recovery actions by monthly/annualized GOP uplift, confidence, effort, risk, and speed. | `store.getOpportunities`, `quantify_recovery_impact` | Ranked `recommendedOpportunityIds` + total recoverable EUR | Risk and Challenge Analyst |
| **06** | **Risk and Challenge Analyst** | Adversarially stress-tests assumptions (occupancy elasticity, guest satisfaction, contract lock-in lag) against historical precedents. | `stress_test_assumptions`, `verify_historical_precedent` | `adversarialChallenges[]` + mitigation notes | Decision Analyst |
| **07** | **Decision Analyst** | Synthesizes a board-ready executive decision brief via Gemini (`gemini-4-hydrogen`) structured JSON schema grounded strictly on engine facts, with deterministic fallback. | `gemini-4-hydrogen:structured_synthesis`, `enforce_human_approval_gate` | `executiveAnswer` (What / Why / Responsible / Worth) | Impact Evaluator |
| **08** | **Impact Evaluator** | Audits verified post-implementation ledger outcomes (Q3 Munich & Zurich cohorts) and confirms €0 claimed realized on unimplemented proposals. | `engine.getObservedHistoricalOutcome`, `audit_realized_vs_forecast` | Verified realization summary + pending evidence gate check | `GENERAL_MANAGER_APPROVAL_GATE` |

---

## Reliability, Fallbacks & Governance

- **Structured Outputs:** Gemini synthesis uses `responseMimeType: "application/json"` with strict `Type.OBJECT` `responseSchema`.
- **Deterministic Fallback:** If `GEMINI_API_KEY` is absent or an upstream Gemini API error occurs, the orchestrator transparently flags `llmSynthesisMode: "DETERMINISTIC_FALLBACK"` with an explanatory `llmNotice` banner while preserving 100% deterministic financial analysis and evidence citations.
- **Human Approval Gate:** The final handoff terminates at `GENERAL_MANAGER_APPROVAL_GATE`. No agent can trigger rate changes, supplier contracts, or roster changes autonomously.
