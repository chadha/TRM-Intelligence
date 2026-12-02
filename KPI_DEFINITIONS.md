# KPI Definitions & USALI Accounting Formulas — TRM Intelligence

All KPIs in TRM Intelligence are calculated deterministically inside `src/server/engine/financialEngine.ts` using cent-level rounding (`Math.round((n + Number.EPSILON) * 100) / 100`). LLMs are strictly prohibited from inventing or recalculating authoritative metrics.

---

## 1. Accounting Hierarchy (Strictly Separated Concepts)

TRM Intelligence enforces USALI 12th Revised Edition boundaries and never conflates the following financial tiers:

1. **Net Revenue** = Sum of net operated revenue across all 6 departments (`Rooms`, `F&B Restaurants`, `Bars & Room Service`, `Meetings & Events`, `Spa & Wellness`, `Other Guest Services`).
2. **Gross Profit** = `Total Net Revenue - Total Cost of Sales (COGS)`.
3. **Departmental Profit** = `Gross Profit - Departmental Labour - Distribution Costs - Other Direct Expenses`.
4. **Gross Operating Profit (GOP)** = `Total Departmental Profit - Total Undistributed Operating Expenses` *(A&G + S&M + POMEC + Utilities + IT)*.
5. **Operating Profit (prototype model)** = `GOP - modeled FF&E Replacement Reserve` *(the demo assumes 4.0% of Total Net Revenue; this is a configurable scenario assumption, not a universal USALI-mandated rate).*
6. **Operating Cash Flow Proxy** = `Operating Profit + Monthly Working Capital Adjustment`.

---

## 2. Core Hospitality KPI Formulas

| KPI | Exact Formula | Unit | Aggregation Level | Notes / Assumptions |
| :--- | :--- | :--- | :--- | :--- |
| **Occupancy** | `(Rooms Sold / Available Room Nights) × 100` | `%` | Property, Group, Monthly, Daily | `Available Room Nights = Property Rooms × Days in Period`. Division-by-zero guarded to `0`. |
| **ADR** | `Gross Room Revenue / Rooms Sold` | `EUR` | Property, Group, Monthly | Average Daily Rate prior to channel commissions. |
| **RevPAR** | `Gross Room Revenue / Available Room Nights` | `EUR` | Property, Group, Monthly | Equivalent to `ADR × (Occupancy / 100)` within rounding tolerance. |
| **NRevPAR** | `(Gross Room Revenue - Room Distribution Commissions) / Available Room Nights` | `EUR` | Property, Group, Monthly | Net RevPAR isolating distribution acquisition efficiency. |
| **TRevPAR** | `Total Net Revenue / Available Room Nights` | `EUR` | Property, Group, Monthly | Total Revenue Per Available Room across all 6 operated departments. |
| **GOPPAR** | `GOP / Available Room Nights` | `EUR` | Property, Group, Monthly | Gross Operating Profit per Available Room. It uses GOP, not Operating Profit after the modeled FF&E reserve. |
| **GOP Margin** | `(GOP / Total Net Revenue) × 100` | `%` | Property, Group, Monthly | Share of total revenue converted into Gross Operating Profit. |
| **Departmental Profit Margin** | `(Departmental Profit / Department Net Revenue) × 100` | `%` | Department × Property / Group | Evaluated against USALI department benchmarks. |
| **Labour Cost Ratio** | `(Total Departmental Labour Cost / Total Net Revenue) × 100` | `%` | Department, Property, Group | Includes permanent wages, overtime, and agency temporary staffing. |
| **Distribution Cost Ratio** | `(Room Distribution Commissions / Gross Room Revenue) × 100` | `%` | Property, Group, Monthly | Policy warning threshold: >10% blended or >35% OTA volume share (`KB-POL-001`). |
| **Revenue Contribution** | `(Department Net Revenue / Total Net Revenue) × 100` | `%` | Department | Shows revenue mix shift across streams. |
| **Budget Variance (%)** | `((Actual - Budget) / |Budget|) × 100` | `%` | Property, Department, Group | Reported for Revenue, Departmental Profit, GOP, and GOPPAR. |
| **MoM / YoY Delta** | Percentage change for currency/PAR metrics; percentage-point (`pts`) difference for ratios & occupancy | `%` or `pts` | Property, Group | MoM compares `2026-10` vs `2026-09`; YoY compares `2026-10` vs `2025-10`. |


## 3. Modeling Assumptions and Accounting Boundaries

The 4.0% FF&E replacement reserve is an explicit synthetic-demo modeling assumption applied after GOP to derive the prototype's Operating Profit measure. It is not presented as a universal USALI requirement or a substitute for a hotel's actual reserve policy, management agreement, owner reporting basis, or accounting treatment. GOPPAR remains calculated from GOP divided by available room nights; the modeled reserve does not enter the GOPPAR numerator.
