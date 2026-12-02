# Hospitality Revenue & Value-Chain Model — TRM Intelligence

This model translates **Marc Helmold's Total Revenue Management value-chain, multi-stream hospitality, segmentation, channel, and service-pricing principles** into the concrete multi-property revenue architecture of **TRM Intelligence**.

---

## 1. End-to-End Hospitality Value Chain (Upstream → Operations → Downstream)

Following Helmold's **Supply Chain & Value Chain Model** *(Ch. 5, Abb. 5.1, p. 68; Ch. 15.4, Abb. 15.3 Input-Transformation-Output, p. 185)* adapted to multi-property hotel groups:

```
UPSTREAM SUPPLY CHAIN              HOTEL OPERATIONS (TRANSFORMATION)          DOWNSTREAM CHANNELS & GUESTS
────────────────────────────       ──────────────────────────────────         ──────────────────────────────
• F&B Food/Beverage Suppliers  ──► • Rooms & Housekeeping (Perishable)    ──► • Zero-Level Direct:
• Linen & Laundry Vendors          • Restaurants & Breakfast Outlets            - Hotel Website (OBT)
• Energy & BMS Utilities           • Bars & In-Room Dining                      - Corporate Direct / CDP
• Permanent & Agency Staffing      • Meetings, Conferences & Banquets           - Offline Direct / Sales
• PMS / POS / CRS Tech Vendors     • Spa & Wellness Facilities                • Indirect Intermediaries:
                                   • Other Guest Services                       - OTAs (Booking, Expedia: 10–30%)
                                   • Undistributed Support (A&G, S&M,           - GDS / TMCs (~9–10%)
                                     POMEC, Utilities, IT)                      - Wholesale / Group Operators
```

* **Key Value-Creation Insight (Helmold Ch. 5.1.10 & Ch. 6.1):** Profit erosion can enter at **any** link in the chain — upstream (supplier dairy/protein inflation +14.8% in Berlin), inside operations (agency temp labour 1.48x cost, kitchen waste 5.6%, idle conference HVAC), or downstream (OTA Preferred Partner commission boosters at 22.4%). Traditional room-only RM misses two-thirds of this profit picture; TRM Intelligence monitors all three simultaneously.

---

## 2. Six-Stream Total Revenue Architecture

Grounded in Helmold's **Hilton Case Study** *(Ch. 1.5.2, pp. 12–13)*, **Four Seasons / FRHI / Marriott TRM definitions** *(pp. 2–4)*, and **USALI 12th Ed.** `[TRM-REC]`:

| Revenue Stream (`DepartmentId`) | Perishable Inventory Unit | Primary Pricing Strategy (Helmold Ch. 4 & 12) | Controllable Value & Margin Drivers |
| :--- | :--- | :--- | :--- |
| **1. Rooms & Accommodation** (`ROOMS`) | Room Nights (`Rooms × Days`) | Dynamic Pricing (BAR spectrum), Corporate Dynamic Pricing (`CDP`), Value-Based Tiering | Channel mix (Direct vs. OTA), net ADR, rate fencing, housekeeping roster & stayover efficiency |
| **2. Restaurants & Food Service** (`FB_RESTAURANTS`) | Seat Hours (`REVPASH`), Breakfast & Dinner Covers | Value-Based Pricing, Menu Engineering, Bundling (Room + Breakfast) | Food COGS %, supplier price pass-through, portion/buffet waste %, kitchen & floor labour productivity |
| **3. Bars & Room Service** (`BARS_ROOM_SERVICE`) | Lounge Seats & Service Windows | Value-Based / Prestige Pricing, Direct-Package Filler Credits | Beverage pour cost, high-margin cocktail mix, lobby bar capture of in-house guests |
| **4. Meetings & Events** (`MEETINGS_EVENTS`) | Function Room Space × Dayparts | Bundling (Space + Catering + AV), Target-Return & Value-Based Pricing | Banquet agency staffing lock-ins (72h rule), catering COGS, conference BMS HVAC alignment |
| **5. Spa & Wellness** (`SPA_WELLNESS`) | Treatment Rooms × Therapist Hours | Dynamic Off-Peak Pricing, Prestige Pricing, Stay-Package Cross-Selling | Therapist utilization rate, off-peak weekday fill, consumable cost control |
| **6. Other Guest Services** (`OTHER_GUEST_SERVICES`) | Parking, Transfers, Late Checkout, Tours | Optional-Product Pricing, Bundling Fillers | High-margin ancillary capture, zero-commission direct upsells |

---

## 3. Customer Segmentation & 7-Step Travel Journey Integration

Aligned with Helmold's **STDP Model** *(Ch. 9, Abb. 9.1–9.2, pp. 99–104)* and **7-Step Travel Process** *(Ch. 12.2, Abb. 12.4, pp. 131–135)*:

### Guest Segments Modeled in TRM Intelligence
1. **Corporate Transient** — High weekday demand, lower price elasticity on peak compression dates, high risk of OTA leakage if corporate direct portal lacks parity or `CDP` flexibility.
2. **Leisure Transient** — Higher price elasticity (`|E| > 1`), sensitive to OTA flash discounts, strong upsell potential for direct value-add bundles (bar credit, late checkout, breakfast).
3. **MICE / Group** — Multi-stream total wallet contributor (Rooms + Meeting Space + Banquet Catering + AV), requiring total-contribution evaluation rather than room-ADR-only evaluation.
4. **Long Stay / Bleisure** *(Ch. 12.3.8, p. 138)* — Extended length-of-stay guests combining weekday business with weekend leisure; lower turnover housekeeping cost per occupied night.

### Channel Economics Across the 7-Step Journey
| Journey Stage (Helmold Abb. 12.4) | Commercial Risk Addressed by TRM Intelligence |
| :--- | :--- |
| **1–4. Inspiration → Research → Planning → Validation** | Weak physical evidence or inconsistent room descriptions drive guests to compare on OTAs instead of booking direct *(Ch. 2.1 p. 16; Ch. 8.2 p. 93)*. |
| **5. Booking (`When?`)** | Unchecked OTA commission boosters (20%–22.4%) erode `NRevPAR` even when `Occupancy` and `RevPAR` rise *(Flagship Berlin Anomaly)*. |
| **6. Travel / On-Property (`What?`)** | Uncaptured restaurant/bar/spa share-of-wallet or erratic agency-staffed service erodes departmental profit and guest value perception. |
| **7. Wow-Sharing (`Post-Stay`)** | Service variability or aggressive cost-cutting hurts TripAdvisor/review scores, shrinking future perceived-value ceiling in the 3C model *(checked by Risk & Challenge Analyst)*. |

---

## 4. Multi-Property Cluster Model (From TRM to FRM)

Helmold *(Ch. 16.1, p. 194)* explicitly predicts **Cluster Revenue Management** — enabling a central commercial and finance team to steer multiple hotels in real time rather than operating in isolated property silos.

TRM Intelligence operationalizes this across **Aurelia Hospitality Group (5 Synthetic Properties)**:
- **Cross-Property Best-Practice Transfer** *(mirroring Hilton Balanced Scorecards, Ch. 6.3 p. 83)*: Successful verified interventions at **Hotel Munich Maximilian** (`OPP-MUC-001` corporate rate fencing) and **Hotel Zurich Lakeview** (`OPP-ZRH-001` F&B menu re-engineering) are stored in the RAG Knowledge Layer (`KB-DEC-001`, `KB-OUT-001`) and automatically retrieved as empirical precedents when diagnosing **Hotel Berlin Mitte** (`PROP-BER`), **Hotel Vienna Ring** (`PROP-VIE`), and **Hotel Amsterdam Canal** (`PROP-AMS`).
- **Role Alignment**: Connects General Managers, Group Revenue Managers, and Finance Directors on one reconciled USALI ledger and Balanced Scorecard hierarchy — directly closing the cross-departmental silo risk flagged in Helmold *(Ch. 1.3 p. 7; Ch. 16.1 p. 196)*.
