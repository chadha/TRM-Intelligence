# TRM Business Rules & Policy Guardrails — TRM Intelligence

This specification translates business principles from **Marc Helmold (*Total Revenue Management*)** and operationalization guardrails from ***Building AI Agents for Finance*** into executable business rules for **TRM Intelligence**.

Every rule explicitly tags its origin:
- `[HELMOLD]` — Grounded directly in Marc Helmold's *Total Revenue Management* (with chapter/page reference).
- `[FIN-AGENTS]` — Grounded directly in *Building AI Agents for Finance*.
- `[TRM-REC]` — Original hospitality engineering recommendation designed for TRM Intelligence (not claimed as a book rule).

---

## 1. Profit-First & Value-Chain Rules

| Rule ID | Principle / Trigger | Business Rule Specification | Origin | Product Enforcement |
| :--- | :--- | :--- | :--- | :--- |
| **BR-01** | Profit Over Volume | Never optimize Occupancy or RevPAR in isolation; evaluate every rate or channel action by its net impact on **NRevPAR**, **Departmental Profit**, and **GOPPAR**. | `[HELMOLD Ch. 1.1.2 p. 3 (Eister); Ch. 16.3.4 p. 199]` | Command Center Divergence Banner & Profitability Engine |
| **BR-02** | 3C Price Corridor | Every pricing recommendation must respect the **3C corridor**: Cost Floor (`variable + direct acquisition cost` — no profit below) ≤ Recommended Price ≤ Customer Perceived Value Ceiling (no demand above), benchmarked against Competition. | `[HELMOLD Ch. 2.3 Abb. 2.3 p. 19]` | Opportunity Analyst & Risk/Challenge Analyst |
| **BR-03** | Early Crisis Intervention (Müller Phase 2) | Detect **Profitability Crisis (`Rentabilitätskrise`)** early: trigger a `CRITICAL` alert whenever Occupancy rises `>= +3.0 pts MoM` while GOPPAR falls `<= -5.0% MoM`. | `[HELMOLD Ch. 10.1 Abb. 10.1 p. 108]` + `[TRM-REC]` | `FinancialIntelligenceEngine.detectAnomalies()` |
| **BR-04** | Controllable Value Driver Focus | Prioritize corrective actions only on **controllable** value drivers (channel mix, menu engineering, portion waste, agency shift scheduling, BMS HVAC timing), not uncontrollable macro factors. | `[HELMOLD Ch. 6.2 p. 80]` | Opportunity Center & Root Cause Investigator |
| **BR-05** | Muda (Waste) Elimination | Classify non-value-adding cost spikes into **obvious waste** (eliminate: kitchen spoilage >3.0%, unapproved OTA boosters, empty-room conference HVAC) and **hidden waste** (reduce: agency temp overtime multipliers, manual rate-parity errors). | `[HELMOLD Ch. 5.1.10 Abb. 5.4 p. 74; Ch. 6.1 p. 78]` | Root Cause Investigator & RAG Policy `KB-POL-002`, `KB-POL-003` |

---

## 2. Distribution Channel & Pricing Rules

| Rule ID | Principle / Trigger | Business Rule Specification | Origin | Product Enforcement |
| :--- | :--- | :--- | :--- | :--- |
| **BR-06** | OTA Commission & Share Ceiling | Because indirect OTA commissions range 10%–30% (Booking.com avg ~15%), flag any urban property whose combined OTA share exceeds **35%** during compression periods or whose booster commission exceeds **17.5%** without prior GM sign-off. | `[HELMOLD Ch. 12.2 pp. 133–134]` + `[TRM-REC thresholds]` | `KB-POL-001` & Anomaly Detector (`ANOM-DIST-*`) |
| **BR-07** | Rate Parity & Direct Value-Add | Maintain clean rate parity across channels (`Kursparität`) while shifting volume to zero-level direct channels via value-add bundles rather than public rate-undercutting wars. | `[HELMOLD Ch. 5.1.5–5.1.6 p. 70; Ch. 13.3.4 p. 148]` | `OPP-AMS-001` & `OPP-MUC-001` |
| **BR-08** | Corporate Dynamic Pricing (CDP) | Replace rigid static corporate rates on high-compression dates with BAR-linked dynamic corporate discounts (`CDP`) and rate fencing to prevent corporate leakage to OTAs. | `[HELMOLD Ch. 12.4 p. 140]` | `OPP-BER-001` & `OPP-MUC-001` |
| **BR-09** | Bundling Leader / Filler / No-Killer Rule | Any hotel package (e.g., Room + Breakfast/Bar credit or MICE Room + Catering + AV) must combine a high-demand **Leader** with a margin-accretive **Filler** and exclude **Killer** items that dilute perceived value. | `[HELMOLD Ch. 4.14 Abb. 4.9–4.11 pp. 57–59]` | Opportunity Analyst & Risk/Challenge Review |
| **BR-10** | Non-Independent Demand & Elasticity Haircut | Because hotel rate tiers lack strict fences and guests qualify for multiple tariffs, every price or channel-shift forecast must apply a conservative demand-elasticity haircut and downside stress test. | `[HELMOLD Ch. 2.5 p. 22; Ch. 12.3.1 p. 136]` + `[FIN-AGENTS]` | Risk & Challenge Analyst (`EVAL-13`) |

---

## 3. Multi-Departmental Hospitality Operating Rules

| Rule ID | Principle / Trigger | Business Rule Specification | Origin | Product Enforcement |
| :--- | :--- | :--- | :--- | :--- |
| **BR-11** | F&B Prime Cost & Menu Engineering | F&B covers Restaurant, Bar, and Room Service (`Ch. 1.5.2 p. 13`). Trigger mandatory menu engineering and supplier review when COGS exceeds **29.5%**, prime cost (COGS + Labour) exceeds **63%**, kitchen waste exceeds **3.0%**, or supplier index jumps `>+6%`. | `[HELMOLD Ch. 1.5.2–1.5.3 p. 13]` + `[TRM-REC thresholds]` | `KB-POL-002` & `OPP-BER-002` |
| **BR-12** | Service Variability & Agency Labour Cap | Service quality degrades with staff variability (`Ch. 8.1.4 p. 92`) while external agency temp staff inflate unit cost ~1.45x. Trigger workforce review when departmental agency temp hours exceed **150 hrs/month**. | `[HELMOLD Ch. 8.1.4 p. 92]` + `[TRM-REC threshold]` | `KB-POL-003`, `OPP-BER-003`, `OPP-VIE-001` |
| **BR-13** | MICE Margin & Sustainability Controls | Meetings & Events target `>=38%` departmental margin with 72-hour delegate headcount locks and BMS smart-energy HVAC scheduling aligned to contracted room occupancy (linking sustainability to profit). | `[HELMOLD Ch. 1.5.2 p. 13; Ch. 12.3.3 p. 136]` + `[TRM-REC]` | `KB-POL-004` & `OPP-VIE-001` |

---

## 4. AI Engineering, Governance & Control-Audit Rules

| Rule ID | Principle / Trigger | Business Rule Specification | Origin | Product Enforcement |
| :--- | :--- | :--- | :--- | :--- |
| **BR-14** | Deterministic Financial Source of Truth | Authoritative KPIs and USALI P&L aggregations are computed strictly in deterministic code; agents have read-only tool access and can never alter ledger records. | `[FIN-AGENTS]` | `FinancialIntelligenceEngine` & `AGENT_DESIGN.md` |
| **BR-15** | Human Approval Gate (Anti-Over-Automation) | Directly addressing Helmold's risk of blind algorithm reliance (`Ch. 1.3 p. 7`, `Ch. 16.1 p. 195`) and Finance Agents operationalization: **no action executes autonomously**. Every recommendation requires explicit General Manager / Finance Director / Revenue Manager approval, with read-only roles blocked server-side (`403`). | `[HELMOLD Ch. 1.3 p. 7; Ch. 16.1 p. 195]` + `[FIN-AGENTS]` | `DecisionGovernanceStore` & `rbac.ts` (`EVAL-20`, `EVAL-22`) |
| **BR-16** | Control-Audit Follow-Up & Honest Impact Attribution | Mirroring Helmold's **Control Audits (CARS reviewed at 1, 2, and 3 months, Ch. 7.2.4 p. 87)** and Finance Agents accountability: approved actions report **€0 verified realized** until closed post-implementation monthly ledger data confirms actual vs. forecast variance. | `[HELMOLD Ch. 7.2.4 p. 87]` + `[FIN-AGENTS]` | `DecisionImpactView` & `Impact Evaluator` (`EVAL-14`) |
| **BR-17** | SAF Screening of Every Recommendation | Every executive recommendation must pass **Suitability** (addresses root cause), **Acceptability** (risk/return transparent to stakeholders), and **Feasibility** (effort, owner, time-to-realize defined). | `[HELMOLD Ch. 3.5 pp. 36–39]` | `OpportunityCenterView` Dossier Schema (`EVAL-15`) |
