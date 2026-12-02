# Product Specification — TRM Intelligence

## 1. Product Vision & Target Users

**Product:** TRM Intelligence — Total Revenue Management & Profit Intelligence Platform  
**Target Customer:** Multi-property hotel groups (5 to 100+ properties) operating rooms, F&B, bars, MICE/events, spa, and ancillary guest services.

### User Personas
- **General Manager (Primary User):** Owns property GOPPAR, guest experience, departmental staffing, and operational execution. Needs clear, evidence-backed answers to why profit moved and which interventions to authorize.
- **Group Revenue Manager (Secondary User):** Manages pricing, channel mix, OTA commission exposure, and total revenue yield (TRevPAR / NRevPAR).
- **Finance Director (Secondary User):** Enforces USALI accounting rigor, budget variance discipline, ROI verification, and auditability across properties.
- **Property Viewer (Read-Only Analyst):** Reviews dashboards and investigation briefs without authority to approve or reject operational decisions.

---

## 2. Core Questions Answered

1. **Where are we losing profitability?** — Isolated at property, department, outlet, and booking channel granularity.
2. **Why is it happening?** — Explained via reconciled GL, PMS, POS, CRS, and Workforce metrics linked to policy thresholds.
3. **Which revenue streams or properties are underperforming?** — Ranked by MoM, YoY, and Budget GOP variance.
4. **What opportunities can recover profit?** — Quantified with transparent assumptions, downside haircuts, effort, risk, and realization timeline.
5. **What should management do next?** — Prioritized decision briefs gated by explicit human approval.
6. **Did the recommended action actually improve financial performance?** — Tracked honestly against post-implementation monthly ledger closes.

---

## 3. Functional Specification by Screen

| Screen | Primary User Goal | Verified Capabilities |
| :--- | :--- | :--- |
| **A. Group Command Center** | Spot group-level profit anomalies immediately | 6 KPI cards (MoM & YoY), 13-month Occupancy vs. GOPPAR divergence chart, department revenue/profit comparison, clickable 5-property matrix, financial alerts, top opportunities. |
| **B. Profitability Intelligence** | Diagnose P&L & cost drivers | Filter by hotel, period, and department; 6-tier USALI profit waterfall; 13-month margin/cost ratio trends; departmental P&L with agency/overtime hours; channel commission table; F&B outlet COGS & waste audit. |
| **C. AI Investigation Center** | Investigate natural-language questions end-to-end | Prompt input + executive presets; executive brief (What / Why / Responsible / Shortfall / Recovery); interactive 8-agent execution trace; traceable formula table; adversarial risk audit; RAG citations. |
| **D. Opportunity Center** | Evaluate & decide on quantified actions | Sort by impact/priority/confidence/speed; filter by status; complete dossier with evidence, assumptions, risks, and Risk & Challenge note; Approve / Reject / Request Further Investigation actions. |
| **E. Decision & Impact Center** | Govern execution & verify realized profit | Implementation status tracking; Forecast vs. Observed comparison (honest €0 on pending actions); synthetic period-close outcome recorder; immutable audit trail. |
| **F. Evaluation Center** | Audit system accuracy & reliability | Live 22-scenario ground-truth test runner; 7 evaluation metrics; category drill-down; data quality reconciliation checks; honest connector readiness registry. |

---

## 4. Non-Negotiable Product Guardrails

- **Decision-Support, Not Autonomous:** No agent or route can execute operational changes without explicit human sign-off.
- **Deterministic Financial Authority:** All numbers shown in dashboards, briefs, and impact models derive from the deterministic engine.
- **Honest Impact Attribution:** Forecast savings are never reported as realized revenue until post-implementation period data exists.
