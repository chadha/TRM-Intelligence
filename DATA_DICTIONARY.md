# Data Dictionary — TRM Intelligence

All datasets in the current prototype are **reproducible synthetic datasets** generated deterministically with seed `20261001` (`src/server/data/syntheticDataset.ts`). Monetary values are stored in **EUR (€)** rounded to cent precision (`2` decimal places).

---

## 1. `HotelProperty`
| Field | Type | Unit / Format | Description |
| :--- | :--- | :--- | :--- |
| `propertyId` | `string` | `PROP-XXX` | Unique canonical hotel identifier (`PROP-BER`, `PROP-MUC`, `PROP-ZRH`, `PROP-VIE`, `PROP-AMS`). |
| `tenantId` | `string` | `tenant_*` | Multi-tenant isolation identifier (`tenant_aurelia_group`). |
| `roomsAvailable` | `number` | Rooms / Night | Daily physical sellable room inventory. |
| `currency` | `'EUR'` | ISO 4217 | Reporting currency. |
| `isSynthetic` | `true` | Boolean | Explicit synthetic provenance flag. |

## 2. `DailyRoomPerformance`
| Field | Type | Unit / Format | Description |
| :--- | :--- | :--- | :--- |
| `recordId` | `string` | `DRP-{CODE}-{DATE}` | Primary key. |
| `period` | `string` | `YYYY-MM` | Reporting month (`2025-10` through `2026-10`). |
| `date` | `string` | `YYYY-MM-DD` | Business date. |
| `roomsAvailable` | `number` | Room Nights | Daily available room inventory. |
| `roomsSold` | `number` | Room Nights | Occupied paid rooms. |
| `roomRevenue` | `number` | EUR | Gross room revenue before distribution commissions. |
| `distributionCommission` | `number` | EUR | OTA/GDS channel commissions attributable to the day. |
| `netRoomRevenue` | `number` | EUR | `roomRevenue - distributionCommission`. |
| `sourceSystem` | `SourceSystemId` | Enum | `PMS_SYNTHETIC`. |
| `qualityStatus` | `DataQualityStatus` | Enum | `VERIFIED` or `ANOMALY_FLAGGED`. |

## 3. `DepartmentalMonthlyLedger`
| Field | Type | Unit / Format | Description |
| :--- | :--- | :--- | :--- |
| `ledgerId` | `string` | `GL-{CODE}-{PERIOD}-{DEPT}` | Primary key used in evidence citations. |
| `departmentId` | `DepartmentId` | Enum | One of 6 operated USALI departments. |
| `netRevenue` | `number` | EUR | Net departmental revenue after allowances. |
| `costOfSales` | `number` | EUR | Direct COGS (food, beverage, spa consumables). |
| `grossProfit` | `number` | EUR | `netRevenue - costOfSales`. |
| `labourCost` | `number` | EUR | Total departmental payroll including overtime & agency temp cost. |
| `regularHours` | `number` | Hours | Scheduled permanent staff working hours. |
| `overtimeHours` | `number` | Hours | Overtime hours incurred during high-occupancy compression. |
| `agencyTempHours` | `number` | Hours | External temporary agency staffing hours (1.45x–1.55x cost). |
| `distributionCost` | `number` | EUR | Channel commissions & booking fees (reconciles to `ReservationSummary`). |
| `otherDirectExpenses` | `number` | EUR | Linen, amenities, kitchen supplies, AV rentals. |
| `departmentalProfit` | `number` | EUR | `grossProfit - labourCost - distributionCost - otherDirectExpenses`. |
| `budgetRevenue` | `number` | EUR | Monthly budgeted departmental revenue. |
| `budgetDepartmentalProfit` | `number` | EUR | Monthly budgeted departmental profit. |
| `lineageHash` | `string` | `sha256:...` | Traceable data lineage identifier. |

## 4. `PropertyUndistributedMonthly`
| Field | Type | Unit / Format | Description |
| :--- | :--- | :--- | :--- |
| `adminAndGeneral` | `number` | EUR | Administrative & General expenses (A&G). |
| `salesAndMarketing` | `number` | EUR | Sales, Marketing, and paid OTA visibility boosters. |
| `propertyOperationsAndMaintenance` | `number` | EUR | Engineering & maintenance (POMEC). |
| `utilitiesAndEnergy` | `number` | EUR | Electricity, HVAC, gas, and water utilities. |
| `itAndSystems` | `number` | EUR | PMS, POS, CRS, and IT licensing. |
| `totalUndistributedExpenses` | `number` | EUR | Sum of the 5 undistributed categories. |
| `workingCapitalAdjustment` | `number` | EUR | Timing adjustment distinguishing GOP / Operating Profit from Operating Cash Flow proxy. |

## 5. `ReservationSummary`, `FBTransactionSummary`, `EventMeetingRecord`
- **`ReservationSummary`**: `channel`, `guestSegment`, `bookingsCount`, `roomNights`, `grossRoomRevenue`, `commissionRatePct`, `commissionCost`, `cancellationRatePct`.
- **`FBTransactionSummary`**: `outlet`, `covers`, `averageCheck`, `revenue`, `foodBeverageCogsPct`, `wastePct`, `supplierPriceIndex` (`100` = baseline).
- **`EventMeetingRecord`**: `eventsHosted`, `totalAttendees`, `roomRentalRevenue`, `cateringRevenue`, `avServicesRevenue`, `eventDirectCost`, `agencyStaffHours`.
