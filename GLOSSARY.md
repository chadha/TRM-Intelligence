# Business Glossary — TRM Intelligence

Plain-language meanings of the business abbreviations used in the app and documentation. For exact formulas, see [KPI_DEFINITIONS.md](KPI_DEFINITIONS.md).

**Jump to:** [Start here](#start-here) · [Performance metrics](#performance-metrics) · [Profit and costs](#profit-and-costs) · [Sales channels and pricing](#sales-channels-and-pricing) · [Hotel operations](#hotel-operations) · [Source systems](#source-systems) · [Management and strategy](#management-and-strategy) · [Codes in this project](#codes-in-this-project) · [A–Z index](#az-index)

Example values are for the whole group in October 2026 and come from the synthetic demo dataset.

## Start here

Six terms explain most of the product:

1. **TRM** looks at revenue from the whole hotel, not only its rooms.
2. **RevPAR** says how well the rooms earn.
3. **TRevPAR** adds every other department, such as restaurants and spa.
4. **GOP** is what remains after the hotel's operating costs.
5. **GOPPAR** spreads that profit over every available room, so hotels of different sizes can be compared.
6. **OTA** bookings can fill rooms while their commission reduces profit.

**The problem this product investigates:** in October 2026 occupancy rose 6.21 points on the previous month, but GOPPAR fell 6.75%. The hotels were busier and less profitable.

## Performance metrics

"Available room" means one room available for one night, sold or not.

| Term | Stands for | In plain language | Example |
| :--- | :--- | :--- | ---: |
| **ADR** | Average Daily Rate | Average price of a room that was sold, before commission | €210.27 |
| **GOPPAR** | Gross Operating Profit Per Available Room | Operating profit per available room | €82.78 |
| **KPI** | Key Performance Indicator | A number used to judge performance | |
| **MoM** | Month over Month | Change from the previous month | |
| **NRevPAR** | Net Revenue Per Available Room | RevPAR after booking commissions | €153.81 |
| **Occupancy** | | Share of available rooms that were sold | 80.72% |
| **pts** | Percentage points | Difference between two percentages: 70% to 75% is +5 pts | |
| **RevPAM** | Revenue Per Available Square Metre | Earnings from event space. Not calculated yet | |
| **RevPAR** | Revenue Per Available Room | Room revenue per available room | €169.72 |
| **REVPASH** | Revenue Per Available Seat Hour | Restaurant earnings per seat and opening hour. Not calculated yet | |
| **TRevPAR** | Total Revenue Per Available Room | Revenue from all departments per available room | €266.99 |
| **YoY** | Year over Year | Change from the same month last year | |

## Profit and costs

How revenue becomes profit, in the order the app calculates it:

| Step | October 2026 |
| :--- | ---: |
| Total net revenue | €7.53M |
| Departmental profit, after each department's direct costs | €4.03M |
| **GOP**, after shared overheads | €2.34M |
| Operating profit, after the modelled FF&E reserve | €2.03M |

| Term | Stands for | In plain language |
| :--- | :--- | :--- |
| **A&G** | Administrative and General | Shared management and office costs |
| **COGS** | Cost of Goods Sold | Cost of what was sold, such as food ingredients. Also called cost of sales |
| **EBITDA** | Earnings Before Interest, Taxes, Depreciation and Amortisation | A common profit measure. The app uses GOP and operating profit instead |
| **FF&E** | Furniture, Fixtures and Equipment | Money reserved to replace items such as beds. The demo assumes 4% of revenue |
| **GL** | General Ledger | The official record of all accounting entries |
| **GOP** | Gross Operating Profit | Departmental profit minus shared overheads |
| **OpEx** | Operating Expenses | Costs of running the hotel. "Undistributed" OpEx is not assigned to one department |
| **P&L** | Profit and Loss statement | Report of revenue, costs and profit for a period |
| **POMEC** | Property Operation, Maintenance and Energy Conservation | Engineering and maintenance costs. Utilities are a separate line here |
| **ROI** | Return on Investment | Gain compared with the money invested |
| **S&M** | Sales and Marketing | Shared cost of promoting and selling the hotel |
| **USALI** | Uniform System of Accounts for the Lodging Industry | Standard hotel accounting layout, so hotels can be compared |

## Sales channels and pricing

| Term | Stands for | In plain language |
| :--- | :--- | :--- |
| **BAR** | Best Available Rate | Public room price open to any guest |
| **CDP** | Corporate Dynamic Pricing | Company discount that moves with BAR instead of a fixed rate |
| **GDS** | Global Distribution System | Network travel agents use to book hotels |
| **LOS** | Length of Stay | Number of nights in a booking |
| **OBT** | Online Booking Tool | In this project, online direct booking on the hotel's website |
| **OTA** | Online Travel Agency | Sites such as Booking.com and Expedia, which charge commission |
| **RFP** | Request for Proposal | A company asking hotels to offer it rates |
| **TMC** | Travel Management Company | Agency that arranges business travel |

## Hotel operations

| Term | Stands for | In plain language |
| :--- | :--- | :--- |
| **BMS** | Building Management System | Controls building equipment, including HVAC |
| **F&B** | Food and Beverage | Restaurants, bars and room service |
| **GM** | General Manager | Person responsible for a hotel |
| **HVAC** | Heating, Ventilation and Air Conditioning | A major energy cost, especially in event space |
| **M&E** | Meetings and Events | The same department as MICE in this app |
| **MICE** | Meetings, Incentives, Conferences and Exhibitions | Group and business event sales |

## Source systems

These are interface definitions in the prototype. No live system is connected.

| Term | Stands for | What it supplies |
| :--- | :--- | :--- |
| **CRS** | Central Reservation System | Bookings and commissions by channel |
| **ERP** | Enterprise Resource Planning | Accounting and ledger data |
| **PMS** | Property Management System | Rooms, rates and occupancy |
| **POS** | Point of Sale | Restaurant and bar sales |
| **WFM** | Workforce Management | Shifts, overtime and agency hours |

## Management and strategy

| Term | Stands for | In plain language |
| :--- | :--- | :--- |
| **BSC** | Balanced Scorecard | Red, yellow and green view of performance |
| **CARS** | Corrective Action Requests | Agreed fixes that are checked again later |
| **CLV** | Customer Lifetime Value | What a guest is worth over all their stays |
| **FRM** | Full Revenue Management | The stage after TRM in Helmold's model |
| **RM** | Revenue Management | Selling the right room at the right price and time |
| **SAF** | Suitability, Acceptability, Feasibility | Three tests for a proposed action |
| **TRM** | Total Revenue Management | Revenue management across every department |
| **VMI** | Vendor-Managed Inventory | The supplier manages the hotel's stock |

## Codes in this project

| Code | Meaning |
| :--- | :--- |
| **BER, MUC, ZRH, VIE, AMS** | Berlin, Munich, Zurich, Vienna, Amsterdam |
| **PROP-** | A hotel, for example `PROP-BER` |
| **OPP-** | A profit opportunity, for example `OPP-BER-001` |
| **KB-POL-** | An operating policy in the knowledge base |
| **ANOM-** | A detected anomaly |
| **EVAL-** | An evaluation scenario |
| **BENCH-** | A model benchmark scenario |

## A–Z index

| Letter | Terms |
| :--- | :--- |
| A–B | [A&G](#profit-and-costs), [ADR](#performance-metrics), [BAR](#sales-channels-and-pricing), [BMS](#hotel-operations), [BSC](#management-and-strategy) |
| C–E | [CARS](#management-and-strategy), [CDP](#sales-channels-and-pricing), [CLV](#management-and-strategy), [COGS](#profit-and-costs), [CRS](#source-systems), [EBITDA](#profit-and-costs), [ERP](#source-systems) |
| F–G | [F&B](#hotel-operations), [FF&E](#profit-and-costs), [FRM](#management-and-strategy), [GDS](#sales-channels-and-pricing), [GL](#profit-and-costs), [GM](#hotel-operations), [GOP](#profit-and-costs), [GOPPAR](#performance-metrics) |
| H–M | [HVAC](#hotel-operations), [KPI](#performance-metrics), [LOS](#sales-channels-and-pricing), [M&E](#hotel-operations), [MICE](#hotel-operations), [MoM](#performance-metrics) |
| N–O | [NRevPAR](#performance-metrics), [OBT](#sales-channels-and-pricing), [Occupancy](#performance-metrics), [OpEx](#profit-and-costs), [OTA](#sales-channels-and-pricing) |
| P | [P&L](#profit-and-costs), [PMS](#source-systems), [POMEC](#profit-and-costs), [POS](#source-systems), [pts](#performance-metrics) |
| R–S | [RevPAM](#performance-metrics), [RevPAR](#performance-metrics), [REVPASH](#performance-metrics), [RFP](#sales-channels-and-pricing), [RM](#management-and-strategy), [ROI](#profit-and-costs), [S&M](#profit-and-costs), [SAF](#management-and-strategy) |
| T–Y | [TMC](#sales-channels-and-pricing), [TRevPAR](#performance-metrics), [TRM](#management-and-strategy), [USALI](#profit-and-costs), [VMI](#management-and-strategy), [WFM](#source-systems), [YoY](#performance-metrics) |
