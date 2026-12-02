<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/hero/hero-dark.png">
  <img alt="TRM Intelligence in three layers: hotel revenue flowing to GOP, the 8-agent investigation ending in human approval, and the system architecture" src="docs/hero/hero-light.png">
</picture>

# TRM Intelligence — Total Revenue Management & Profit Intelligence Platform

**Team:** `team_SoloSpark`  
**Product Promise:** Turn fragmented multi-property hotel data into explainable, prioritized, and measurable financial decisions.

TRM Intelligence is an enterprise decision-support SaaS platform built for hotel General Managers, Group Revenue Managers, and Finance Directors overseeing multi-property hotel groups. It combines a deterministic USALI-aligned financial calculation engine, a structured Agentic RAG policy layer, an 8-stage investigation workflow using Qwen (`Qwen/Qwen3-30B-A3B-Instruct-2507`) through Nebius Token Factory as the primary reasoning model, with Gemini (`gemini-4-hydrogen`) as a secondary fallback, human-in-the-loop approval gates, and a 23-scenario ground-truth evaluation harness.

---

## Key Capabilities Implemented

1. **Group Command Center** — Unified multi-property executive view of Total Revenue, GOP, Operating Profit, GOPPAR, RevPAR, NRevPAR, TRevPAR, and Occupancy with MoM & YoY deltas, 13-month Occupancy vs. GOPPAR divergence chart, departmental breakdown, property comparison table, automated financial alerts, and ranked profit recovery opportunities.
2. **Profitability Intelligence** — Filterable by hotel, reporting period (13 months: Oct 2025 – Oct 2026), and department. Explicitly separates Revenue, Gross Profit, Departmental Profit, GOP, Operating Profit, and Operating Cash Flow Proxy, alongside channel commission audits and F&B outlet COGS/waste diagnostics.
3. **AI Investigation Center (Flagship)** — Natural-language investigation orchestrating 8 specialized agents (`TRM Supervisor` → `Revenue Analyst` → `Profitability Analyst` → `Root Cause Investigator` → `Opportunity Analyst` → `Risk and Challenge Analyst` → `Decision Analyst` → `Impact Evaluator`) with step-by-step tool traces, traceable deterministic formulas, adversarial stress checks, and RAG policy citations.
4. **Opportunity Center** — Ranked interventions scored by estimated monthly/annualized GOP impact, confidence, effort, risk, and time to realization, complete with calculation assumptions, risks, and GM approval controls.
5. **Decision & Impact Center** — Executive authorization queue enforcing human approval gates and RBAC, Forecast vs. Observed ledger comparison (showing €0 observed post-implementation on pending actions until post-close data exists), synthetic post-implementation period-close recording, and an append-only audit log held in memory for the lifetime of the running prototype process.
6. **Evaluation Center** — Live 23-scenario evaluation suite covering all 10 required test categories using deterministic arithmetic and guardrail checks (never relying solely on LLM judges for financial math), plus data quality reconciliation checks and honest interface-ready connector definitions.

---

## Honest Scope & Synthetic Data Disclosure

- **Synthetic Data Only:** All 5 hotel properties (*Aurelia Hospitality Group*: Berlin Mitte, Munich Maximilian, Zurich Lakeview, Vienna Ring, Amsterdam Canal) and 13 reporting months (`2025-10` to `2026-10`) are generated reproducibly by `src/server/data/syntheticDataset.ts` (seed `20261001`).
- **No Fake External Integrations:** Live PMS, POS, ERP, WFM, and CRS connectors are not simulated; typed connector contracts are defined in `src/server/data/connectors.ts` ready for future enterprise deployment.
- **Decision-Support Only:** Autonomous pricing or ledger mutations are disabled by design. Every operational action requires explicit executive approval.

---

## Executive Demonstration Walkthrough

**Opening Hook:**  
*"Your hotel group is growing occupancy and revenue, but profitability is declining. Which property is responsible, why is it happening, and what should you do?"*

1. **Group Command Center (0:00 – 0:30):** Show October 2026 metrics for Aurelia Hospitality Group. Point out Occupancy up **+6.21 pts MoM** and Total Revenue up, while **Group GOPPAR declined** — immediately highlighted in the 13-month divergence chart and the property comparison table pointing to **Hotel Berlin Mitte**.
2. **Profitability Anomaly Discovery (0:30 – 0:55):** Click *Hotel Berlin Mitte* or open **Profitability Intelligence** to expose the USALI waterfall, showing distribution cost ratio surging to 13.7% and F&B departmental margin collapsing to 7.2% despite higher occupancy.
3. **AI Investigation Center (0:55 – 1:40):** Click **Investigate Root Cause** to run the flagship prompt across all 8 agents. Walk through the step-by-step execution trace: Revenue Analyst proves OTA mix jumped to 56% (22.4% Booking.com booster), Root Cause Investigator cites F&B 38.6% COGS + 5.6% waste + 640 agency hours, and Risk & Challenge Analyst stress-tests a -3.5 pt occupancy downside scenario.
4. **Opportunity Center & GM Approval (1:40 – 2:20):** Click **Review & Decide** on `OPP-BER-001` (Deactivate Unapproved OTA Boosters) or `OPP-BER-002` (F&B Re-Pricing & Waste Controls). Review assumptions, policy breaches (`KB-POL-001`, `KB-POL-002`), and click **Approve Action** as General Manager (demonstrate switching to *Property Viewer* role to show RBAC blocking unauthorized approvals).
5. **Decision & Impact + Evaluation Center (2:20 – 3:00):** Open **Decision & Impact** to show observed post-implementation baseline comparisons for Munich & Zurich alongside the honest **€0 (Pending)** state for newly approved Berlin actions (optionally record a synthetic Nov 2026 period close to demonstrate variance tracking). Finish on **Evaluation Center** showing 23/23 deterministic and governance tests passing.

**Closing Line:**  
**TRM Intelligence turns hotel data into explainable decisions and measurable profit improvement.**

---

## Documentation Index

- `GLOSSARY.md` — Plain-language meanings of the business abbreviations
- `ARCHITECTURE.md` — System design, runtime stack trade-offs, and layer separation
- `PRODUCT_SPEC.md` — Personas, workflows, and functional requirements
- `DOMAIN_MODEL.md` — Canonical hospitality entities and relationships
- `DATA_DICTIONARY.md` — Table fields, types, units, and lineage rules
- `KPI_DEFINITIONS.md` — Exact USALI formulas, units, and accounting boundaries
- `AGENT_CONTRACTS.md` — 8-agent typed input/output contracts and tool permissions
- `BOOK_TO_PRODUCT_MAPPING.md` — Explicit mapping from *Building AI Agents for Finance* and *Accel AI Innovate: Berlin*
- `EVALUATION.md` — 23-scenario evaluation framework and metrics
- `SECURITY.md` — Multi-tenancy, RBAC, secrets, audit trails, and prototype limitations
- `IMPLEMENTATION_PLAN.md` — Build phases and verification checklist
