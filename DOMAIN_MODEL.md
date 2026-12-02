# Canonical Hospitality Domain Model — TRM Intelligence

## 1. Entity Relationship Overview

The TRM Intelligence canonical model aligns with the **Uniform System of Accounts for the Lodging Industry (USALI 12th Revised Edition)** and is designed to map cleanly to PostgreSQL relational tables.

```
Tenant (1) ──< HotelProperty (5)
                 ├──< DailyRoomPerformance (395 days × 5 = 1,975 rows)
                 ├──< ReservationSummary (6 channels × 13 periods × 5 = 390 rows)
                 ├──< DepartmentalMonthlyLedger (6 depts × 13 periods × 5 = 390 rows)
                 ├──< PropertyUndistributedMonthly (13 periods × 5 = 65 rows)
                 ├──< FBTransactionSummary (4 outlets × 13 periods × 5 = 260 rows)
                 ├──< EventMeetingRecord (13 periods × 5 = 65 rows)
                 ├──< GroundTruthAnomaly (5 seeded anomalies)
                 └──< ProfitOpportunity (7 active + historical initiatives)
                        └──< AuditLogEntry (immutable event stream)
```

---

## 2. Core Entities

1. **`HotelProperty`**: Multi-property master entity carrying `propertyId`, `tenantId`, `code`, `city`, `segment`, `roomsAvailable`, `currency`, `generalManager`, and `isSynthetic: true`.
2. **`DepartmentDefinition`**: Canonical 6 operated departments (`ROOMS`, `FB_RESTAURANTS`, `BARS_ROOM_SERVICE`, `MEETINGS_EVENTS`, `SPA_WELLNESS`, `OTHER_GUEST_SERVICES`) with USALI category and target margins.
3. **`DailyRoomPerformance`**: Daily PMS grain recording `roomsAvailable`, `roomsSold`, `roomRevenue`, `distributionCommission`, and `netRoomRevenue`. Sums identically to the monthly `ROOMS` ledger.
4. **`ReservationSummary`**: Monthly channel & guest-segment grain (`Direct Web`, `Corporate Direct`, `Booking.com OTA`, `Expedia OTA`, `GDS / TMC`, `Wholesale / Group`) capturing commission rates and cancellation behavior.
5. **`DepartmentalMonthlyLedger`**: Authoritative USALI monthly P&L per property and department, separating `grossRevenue`, `netRevenue`, `costOfSales`, `grossProfit`, `labourCost` (with regular, overtime, and agency hours/costs), `distributionCost`, `otherDirectExpenses`, `departmentalProfit`, and budget targets.
6. **`PropertyUndistributedMonthly`**: Property-level undistributed operating expenses (`adminAndGeneral`, `salesAndMarketing`, `propertyOperationsAndMaintenance`, `utilitiesAndEnergy`, `itAndSystems`) plus `workingCapitalAdjustment` for Operating Cash Flow proxy separation.
7. **`FBTransactionSummary`**: Outlet-level POS economics (`Main Restaurant`, `Breakfast Service`, `Lobby Bar & Lounge`, `In-Room Dining`) with covers, average check, COGS %, kitchen waste %, and supplier price index.
8. **`EventMeetingRecord`**: MICE operational record separating room rental, catering, and AV revenue alongside event direct costs and agency staffing hours.
9. **`KnowledgeDocument`**: Unstructured RAG entity strictly typed as `POLICY_RULE`, `FORMULA_STANDARD`, `HISTORICAL_FACT`, or `MANAGEMENT_DECISION`.
10. **`ProfitOpportunity` & `AuditLogEntry`**: Governance entities tracking quantified opportunities, explicit human approval metadata, honest observed-vs-forecast outcomes, and immutable audit history.

---

## 3. Data Provenance & Lineage Invariants

Every ledger record carries:
- `tenantId`: Enforces multi-tenant isolation boundary.
- `sourceSystem`: `PMS_SYNTHETIC`, `POS_SYNTHETIC`, `ERP_GL_SYNTHETIC`, `WFM_LABOUR_SYNTHETIC`, or `CRS_CHANNEL_SYNTHETIC`.
- `lineageHash`: Deterministic hash identifier (`sha256:{CODE}:{PERIOD}:{DEPT}:v1`).
- `qualityStatus`: `VERIFIED`, `RECONCILED`, `ANOMALY_FLAGGED`, or `IMPUTED`.
