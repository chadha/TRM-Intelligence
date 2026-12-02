# KPI & Financial Formulas Specification — TRM Intelligence

**Purpose:** Authoritative mathematical and KPI reference for **TRM Intelligence**, explicitly distinguishing:
1. Formulas **written algebraically** in Marc Helmold (*Total Revenue Management: Fallstudien, bewährte Praktiken und Einblicke in die Branche*, Springer Gabler, 2023 / English original 2020) — tagged **`[HELMOLD-EXPLICIT]`**.
2. Hospitality KPIs **named** in Helmold (Chapter 1.5.3 & Acronym List) whose standard **USALI (12th Revised Edition)** algebraic definitions are supplied by TRM Intelligence — tagged **`[HELMOLD-NAMED + USALI-12TH]`**.
3. Extended USALI P&L hierarchy, variance, anomaly-trigger, and post-close attribution formulas implemented in TRM Intelligence's deterministic engine — tagged **`[USALI-12TH / TRM-REC]`**.
4. Engineering & arithmetic governance invariants drawn from *Building AI Agents for Finance* (Dupouy & El Mofatiche, Packt) — tagged **`[FIN-AGENTS]`**.
5. Unresolved hospitality measurement gaps scheduled for Phase 2 — tagged **`[KNOWLEDGE-GAP / PHASE-2]`**.

> **Strict Attribution Rule:** Marc Helmold names `REVPAR`, `NREVPAR`, `GOPPAR`, and `REVPASH` in Chapter 1.5.3 (p. 13) and the Acronym List (p. XXI), and prints explicit formulas for Price Elasticity, Break-Even Volume, Unit Cost, Target-Return Price, and Markup Price. Helmold does **not** print algebraic USALI equations for `ADR`, `RevPAR`, `NRevPAR`, `TRevPAR`, `GOPPAR`, `GOP`, or FF&E Reserve. TRM Intelligence never attributes standard USALI equations or proprietary thresholds to Helmold.

---

## 1. Non-Negotiable Arithmetic Invariant `[FIN-AGENTS]`

All calculations in TRM Intelligence obey three deterministic engineering rules from *Building AI Agents for Finance*:
1. **Zero LLM Arithmetic:** Large language models (`gemini-4-hydrogen`) are strictly forbidden from computing KPIs, ratios, variances, or financial recovery estimates. Every figure displayed in the UI or cited in an Executive Decision Brief originates in `src/server/engine/financialEngine.ts` (`FinancialIntelligenceEngine`).
2. **Cent-Precision Rounding:** Monetary and percentage figures use half-away-from-zero cent rounding:
   $$\text{round2}(x) = \frac{\text{round}((x + \varepsilon) \times 100)}{100}$$
3. **Zero-Division & NaN Safety (`EVAL-21`):** Every ratio denominator is guarded (`denominator > 0 ? ... : 0`, and `|prior| < 0.0001 ? 0 : ...`). Querying an empty or unpopulated period returns safe zeroed KPIs and `null` deltas without throwing or producing `NaN`/`Infinity`.

---

## 2. Formulas Explicitly Documented in Marc Helmold `[HELMOLD-EXPLICIT]`

These five formulas appear algebraically in Marc Helmold's *Total Revenue Management* (2023/2020):

### 2.1 Price Elasticity of Demand
- **Source:** Helmold, Sec. 2.5, Abb. 2.5 (p. 22) & Abb. 2.6 (p. 23).
- **Formula:**
  $$E = \frac{\%\ \Delta\text{Volume}}{\%\ \Delta\text{Price}} = \frac{\%\ \text{Volumenänderung}}{\%\ \text{Preisänderung}}$$
- **Documented Decision Rule:** Revenue is maximized at unit elasticity ($|E| = 1$). When $|E| > 1$ (elastic), price increases reduce volume proportionally more than price gain; when $|E| < 1$ (inelastic), price increases expand revenue.
- **TRM Intelligence Usage:** Governs adversarial downside stress testing on rate/menu-price recommendations (`OPP-BER-001`, `OPP-BER-002`, `OPP-AMS-001`) by the **Risk & Challenge Analyst**.
- **Documented Gap:** Abb. 2.6 provides cross-industry bands (Price promos $<-5$, Airlines $-1\text{ to }-5$, Consumer goods $-2\text{ to }-3$, Luxury cars $-1.5\text{ to }-2$, Software $-1.2\text{ to }-2$, Mobile airtime $-0.5\text{ to }-1$, Pharma $-0.2\text{ to }-0.7$) but **no hotel-segment empirical elasticity benchmarks** (`[KNOWLEDGE-GAP / PHASE-2]`).

### 2.2 Break-Even Volume
- **Source:** Helmold, Sec. 4.6, Abb. 4.4 (p. 50).
- **Formula:**
  $$\text{Break-Even Volume} = \frac{\text{Fixed Costs}}{\text{Price} - \text{Variable Cost per Unit}}$$
- **Book Worked Example:** Fixed Costs $= 300{,}000$, Price $= 20$, Variable Cost $= 10 \Rightarrow 300{,}000 / (20 - 10) = 30{,}000$ units. *(Note: The running body text on p. 49 contains a minor print typo stating 20,000, while Abb. 4.4 computes the exact arithmetic result of 30,000.)*
- **TRM Intelligence Usage:** Defines the 3C Cost Floor (*"Keine Gewinne unter diesem Preis"*, Abb. 2.3) for evaluating whether incremental OTA flash-promotion rooms (`PROP-AMS`) or MICE delegate packages (`PROP-VIE`) clear variable contribution margins.

### 2.3 Unit Cost
- **Source:** Helmold, Sec. 4.16, Abb. 4.12 (p. 61).
- **Formula:**
  $$\text{Unit Cost} = \text{Variable Cost} + \frac{\text{Fixed Costs}}{\text{Forecast Sales Units}}$$
- **Book Worked Example:** $10 + (300{,}000 / 50{,}000) = 16\text{ EUR}$.
- **TRM Intelligence Usage:** Basis for comparing fully loaded room/cover cost against net realized yield during compression periods when variable agency staffing shifts unit cost upward.

### 2.4 Target-Return Price
- **Source:** Helmold, Sec. 4.7–4.8, Abb. 4.5 (pp. 51–52).
- **Formula:**
  $$\text{Target-Return Price} = \text{Unit Cost} + \frac{\text{Target ROI \%} \times \text{Invested Capital}}{\text{Forecast Sales Units}}$$
- **Book Worked Example:** $16 + (0.20 \times 1{,}000{,}000) / 50{,}000 = 20\text{ EUR}$. *(Note: Abb. 4.5 visually prints an `x` between Unit Cost and the second term, while the worked equation on pp. 51–52 is strictly additive.)*
- **TRM Intelligence Usage:** Informs multi-year owner ROI and capital-return benchmarks (future Asset Management / Owner View extension).

### 2.5 Markup Price
- **Source:** Helmold, Sec. 4.16, Abb. 4.13 (p. 62).
- **Formula:**
  $$\text{Markup Price} = \frac{\text{Unit Cost}}{1 - \text{Desired Return on Sales}}$$
- **Book Worked Example:** $16 / (1 - 0.20) = 20\text{ EUR}$.
- **TRM Intelligence Usage:** Reference formula for F&B menu re-engineering pass-through pricing (`OPP-BER-002`, `OPP-ZRH-001`) when supplier price indices surge above policy thresholds (`KB-POL-002`).

### 2.6 Conceptual Pricing Optimization Referenced (No Closed-Form Equation Printed)
- **Plaza Alexandria Dynamic Multipliers (Helmold, Sec. 12.11, p. 141; citing Bayoumi et al., 2013):** Dynamic pricing multipliers centered around `1.0` applied to base BAR rates across booking lead-time and occupancy bands, validated via Monte Carlo simulation.
- **Capacity Allocation / Overbooking & Hurdle/Bid Prices (Helmold, Ch. 16.3.5, pp. 200–202):** Conceptual ACRM architecture; no algebraic EMSR-b or Littlewood equation is printed in Helmold (`[KNOWLEDGE-GAP / PHASE-2]`).

---

## 3. Hospitality KPIs Named in Helmold with Standard USALI Formulas `[HELMOLD-NAMED + USALI-12TH]`

Helmold's Hilton case study (Sec. 1.5.3, p. 13) and Acronym List (p. XXI) explicitly name the following hospitality KPIs. Because Helmold does not publish their algebraic formulas, TRM Intelligence implements standard **USALI 12th Revised Edition** formulas:

| KPI | Helmold Reference | Algebraic Formula (`[USALI-12TH / TRM-REC]`) | Engine Status (`financialEngine.ts`) |
| :--- | :--- | :--- | :--- |
| **RevPAR** | Sec. 1.5.3 (p. 13), p. XXI | $\text{RevPAR} = \frac{\text{Gross Room Revenue}}{\text{Total Available Room Nights}} = \text{ADR} \times \frac{\text{Occupancy \%}}{100}$ | **Live** (`computeRawKPIs`, L197) |
| **NRevPAR** | Sec. 1.5.3 (p. 13), p. XXI | $\text{NRevPAR} = \frac{\text{Gross Room Revenue} - \text{Room Distribution Costs}}{\text{Total Available Room Nights}}$ | **Live** (`computeRawKPIs`, L199) |
| **GOPPAR** | Sec. 1.5.3 (p. 13), p. XXI | $\text{GOPPAR} = \frac{\text{Gross Operating Profit (GOP)}}{\text{Total Available Room Nights}}$ | **Live** (`computeRawKPIs`, L200) |
| **REVPASH** | Acronym List (p. XXI) | $\text{REVPASH} = \frac{\text{Outlet F\&B Revenue}}{\text{Available Seats} \times \text{Operating Hours}}$ | **Phase 2** (`[KNOWLEDGE-GAP]`: seat-hour POS telemetry required) |
| **BAR** | Acronym List (p. XXI), Ch. 12.9 (p. 139) | Public non-qualified Best Available Rate spectrum anchor | **Conceptual / Policy** (referenced in `KB-POL-001`, `OPP-AMS-001`) |
| **Restaurant Covers & Avg Check** | Sec. 1.5.3 (p. 13) | $\text{Avg Check} = \frac{\text{Outlet Revenue}}{\text{Covers}}$ | **Live** (`getFBOutletBreakdown`, L439) |
| **Staff Productivity** | Sec. 1.5.3 (p. 13) | Operational proxy: $\text{Labour Cost Ratio} = \frac{\text{Dept Labour}}{\text{Dept Net Revenue}} \times 100$ + Overtime & Agency Temp Hours | **Live** (`getDepartmentPerformance`, L282–298) |
| **Menu Engineering (`Menüplanung`)** | Sec. 1.5.3 (p. 13) | Outlet Food & Beverage COGS %, Waste %, Supplier Price Index | **Live** (`getFBOutletBreakdown`, L422–442) |
| **Table Turn Time & Seating Efficiency** | Sec. 1.5.3 (p. 13) | Minutes per cover / occupied seat-minutes vs capacity | **Phase 2** (`[KNOWLEDGE-GAP]`: table-management POS timestamps required) |
| **Basket & Package Analysis** | Sec. 1.5.3 (p. 13) | Ancillary attachment rate & Leader/Filler bundle contribution margin | **Phase 2** (`[KNOWLEDGE-GAP]`: folio-level line-item basket feed required) |

---

## 4. Core USALI 6-Tier Profit Hierarchy & Engine Formulas `[USALI-12TH / TRM-REC]`

Implemented deterministically in `src/server/engine/financialEngine.ts` and enforced in `EVAL-01` through `EVAL-04`:

### 4.1 Core Top-Line & Capacity KPIs
- **Available Room Nights:**
  $$\text{Rooms Available Total} = \sum_{p \in \text{Scope}} \sum_{d=1}^{\text{Days}(m)} \text{RoomsAvailable}_{p,d}$$
- **Occupancy % (`EVAL-01`):**
  $$\text{Occupancy \%} = \left(\frac{\text{Rooms Sold Total}}{\text{Rooms Available Total}}\right) \times 100$$
- **Average Daily Rate — ADR (`EVAL-02`):**
  $$\text{ADR} = \frac{\text{Gross Room Revenue}}{\text{Rooms Sold Total}}$$
- **Total Revenue Per Available Room — TRevPAR:**
  $$\text{TRevPAR} = \frac{\text{Total Net Revenue (All 6 Departments)}}{\text{Rooms Available Total}}$$
  *(Note: TRevPAR operationalizes Helmold's Ch. 1 TRM mandate to measure all revenue streams beyond rooms alone.)*

### 4.2 Six-Tier USALI Profit Waterfall (`EVAL-03`)
TRM Intelligence strictly enforces monotonic financial tier separation (`Total Revenue > Gross Profit > Departmental Profit > GOP > Operating Profit`) so neither users nor agents ever conflate revenue with profit:

1. **Tier 1 — Total Net Revenue:**
   $$\text{Total Revenue} = \sum_{dept \in \text{6 Depts}} \text{NetRevenue}_{dept}$$
   *(Departments: Rooms, F&B Restaurants, Bars & Room Service, Meetings & Events, Spa & Wellness, Other Guest Services)*
2. **Tier 2 — Gross Profit:**
   $$\text{Gross Profit} = \text{Total Revenue} - \text{Cost of Sales (COGS)}$$
3. **Tier 3 — Total Departmental Profit:**
   $$\text{Departmental Profit}_{dept} = \text{NetRevenue}_{dept} - \text{COGS}_{dept} - \text{Labour}_{dept} - \text{DistributionCost}_{dept} - \text{OtherDirect}_{dept}$$
   $$\text{Total Departmental Profit} = \sum_{dept} \text{Departmental Profit}_{dept}$$
4. **Tier 4 — Gross Operating Profit (GOP):**
   $$\text{GOP} = \text{Total Departmental Profit} - \text{Undistributed Operating Expenses}$$
   *(Undistributed OpEx = A&G + Sales & Marketing + POMEC + Utilities + IT Systems)*
5. **Tier 5 — Operating Profit (EBITDA-less-FF&E Proxy):**
   $$\text{FF\&E Reserve} = 0.04 \times \text{Total Revenue}$$
   $$\text{Operating Profit} = \text{GOP} - \text{FF\&E Reserve}$$
   *(4.0% FF&E replacement reserve is a standard hospitality management-contract convention, tagged `[USALI-12TH / TRM-REC]`, not sourced from Helmold.)*
6. **Tier 6 — Operating Cash Flow Proxy:**
   $$\text{Operating Cash Flow Proxy} = \text{Operating Profit} + \text{Working Capital Adjustment}$$
   *(Aligns with Helmold Ch. 10.3 Abb. 10.3–10.5 insistence on keeping P&L `GuV` distinct from Cash Flow `Kapitalflussrechnung`.)*

### 4.3 Operating Efficiency & Margin Ratios
- **GOP Margin %:** $\frac{\text{GOP}}{\text{Total Revenue}} \times 100$
- **Departmental Profit Margin %:** $\frac{\text{Departmental Profit}_{dept}}{\text{NetRevenue}_{dept}} \times 100$
- **Labour Cost Ratio %:** $\frac{\text{Total Departmental Labour}}{\text{Total Revenue}} \times 100$
- **Distribution Cost Ratio %:** $\frac{\text{Total Room Distribution Commissions}}{\text{Gross Room Revenue}} \times 100$
- **Effective Channel Commission %:** $\frac{\text{Channel Commission Cost}}{\text{Channel Gross Room Revenue}} \times 100$
- **Weighted Outlet COGS % & Waste %:**
  $$\text{Weighted COGS \%} = \frac{\sum (\text{COGS\%}_i \times \text{Revenue}_i)}{\sum \text{Revenue}_i}, \quad \text{Weighted Waste \%} = \frac{\sum (\text{Waste\%}_i \times \text{Revenue}_i)}{\sum \text{Revenue}_i}$$

### 4.4 Period Variance & Budget Comparison Formulas
- **Percentage Delta (MoM, YoY, Budget):**
  $$\Delta\% = \frac{\text{Current} - \text{Prior}}{|\text{Prior}|} \times 100 \quad (\text{0 if } |\text{Prior}| < 0.0001)$$
- **Percentage-Point Delta (Occupancy, Labour Ratio, Distribution Ratio, Dept Margin):**
  $$\Delta\text{pts} = \text{round2}(\text{Current\%} - \text{Prior\%})$$

### 4.5 Deterministic Anomaly Trigger Formulas (`detectAnomalies`, L450–532) `[TRM-REC]`
Operationalizes Helmold's Müller Phase 2 Profitability Crisis early-warning principle (Abb. 10.1) and Hilton BSC Red/Yellow/Green alerting (Abb. 6.6):
1. **Occupancy–GOPPAR Divergence (`ANOM-DIV`):**
   - Trigger: $\Delta\text{Occupancy}_{\text{MoM}} \ge +3.0\text{ pts} \;\land\; \Delta\text{GOPPAR}_{\text{MoM}} \le -5.0\%$
   - Severity: `CRITICAL` if $\Delta\text{GOPPAR}_{\text{MoM}} \le -15\%$, else `HIGH`.
2. **Distribution Cost Escalation (`ANOM-DIST`):**
   - Trigger: $\Delta\text{DistributionRatio}_{\text{MoM}} \ge +2.0\text{ pts}$
   - Severity: `CRITICAL` if $\ge +4.0\text{ pts}$, else `HIGH`.
   - Impact: $-\left(\text{DistributionCost}_{\text{curr}} - \text{DistributionCost}_{\text{prev}}\right)$
3. **Departmental Margin Collapse (`ANOM-DEPT`):**
   - Trigger: $\Delta\text{DeptMargin}_{\text{MoM}} \le -5.0\text{ pts} \;\land\; \Delta\text{DeptProfit}_{\text{MoM}} < -€10{,}000$
   - Severity: `CRITICAL` if $\Delta\text{DeptMargin}_{\text{MoM}} \le -15.0\text{ pts}$, else `HIGH`.
4. **Property BSC Status Flag (`getPropertyComparison`, L324–325):**
   - `ALERT` (Red): $\Delta\text{GOPPAR}_{\text{MoM}} \le -10\%$
   - `WATCH` (Yellow): $-10\% < \Delta\text{GOPPAR}_{\text{MoM}} \le -3\%$
   - `ON_TRACK` (Green): $\Delta\text{GOPPAR}_{\text{MoM}} > -3\%$

### 4.6 Verified Post-Implementation Impact Attribution (`getObservedHistoricalOutcome`, L538–603) `[TRM-REC]`
Operationalizes Helmold's Control Audits / CARS follow-up (Ch. 7.2.4) and *Building AI Agents for Finance* honest outcome verification (`EVAL-14`):
- **Distribution Savings Attribution (`OPP-MUC-001`):**
  $$\text{Realized Savings} = \sum_{m \in \text{Post}} \left(\text{RoomRev}_m \times \frac{\overline{\text{DistRatio}}_{\text{Pre}}}{100} - \text{ActualDistCost}_m\right)$$
- **F&B Margin Recovery Attribution (`OPP-ZRH-001`):**
  $$\text{Realized Profit Gain} = \sum_{m \in \text{Post}} \left(\text{ActualDeptProfit}_m - \text{DeptRev}_m \times \frac{\overline{\text{DeptMargin}}_{\text{Pre}}}{100}\right)$$
- **Unimplemented Actions (`OPP-BER-001..003`, `OPP-VIE-001`, `OPP-AMS-001`):** Strictly returns `hasObservedData: false`, `observedCumulativeEur: null` (€0 claimed realized until actual post-close ledger entries are posted).
- **Forecast-vs-Actual Accuracy (`evalSuite.ts`, L556–562):**
  $$\text{Forecast Accuracy \%} = \max\left(0,\; \left(1 - \frac{|\text{TotalObserved} - \text{TotalForecast}|}{\text{TotalForecast}}\right) \times 100\right)$$

---

## 5. Identified Formula & Telemetry Gaps `[KNOWLEDGE-GAP / PHASE-2]`

To progress TRM Intelligence from Total Revenue Management (TRM) to Full Revenue Management (FRM, Helmold Ch. 16), five additional formulas require external hospitality research and richer operational feeds:
1. **REVPASH & Table-Turn Velocity:** Requires POS seat-count, meal-period open hours, and check open/close timestamps.
2. **RevPAM (Revenue per Available Square Meter) & Function-Space Utilization:** Requires MICE sales & catering space-booking schemas.
3. **Total Guest Displacement Algebra:** Quantifying net profit trade-off when accepting a low-ADR MICE group block that brings high-margin banquet/bar spend vs. displacing high-ADR transient rooms.
4. **Empirical Hospitality Segment Price Elasticity ($E_{seg,lead}$):** Requires econometric estimation from historical property booking-curve & rate-shopper logs (Helmold Abb. 2.6 lacks hospitality figures).
5. **Customer Lifetime Value (CLV) Net of Acquisition Cost:** Required to implement Helmold Ch. 16.3.5 customer-value scoring and direct-loyalty shift attribution.
