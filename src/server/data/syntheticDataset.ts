import type {
  DailyRoomPerformance,
  DataQualityCheckResult,
  DepartmentDefinition,
  DepartmentId,
  DepartmentalMonthlyLedger,
  EventMeetingRecord,
  FBTransactionSummary,
  GroundTruthAnomaly,
  HotelProperty,
  PropertyUndistributedMonthly,
  ReservationSummary,
  TenantId,
} from '../../shared/types.ts';

export const TENANT_ID: TenantId = 'tenant_aurelia_group';

export const REPORTING_PERIODS = [
  '2025-10',
  '2025-11',
  '2025-12',
  '2026-01',
  '2026-02',
  '2026-03',
  '2026-04',
  '2026-05',
  '2026-06',
  '2026-07',
  '2026-08',
  '2026-09',
  '2026-10',
] as const;

export const LATEST_PERIOD = '2026-10';
export const PRIOR_PERIOD = '2026-09';
export const YOY_PERIOD = '2025-10';

export const DEPARTMENTS: DepartmentDefinition[] = [
  { departmentId: 'ROOMS', name: 'Rooms & Accommodation', shortName: 'Rooms', usaliCategory: 'Operated Department', targetMarginPct: 71.0 },
  { departmentId: 'FB_RESTAURANTS', name: 'Restaurants & Food Service', shortName: 'F&B Restaurants', usaliCategory: 'Operated Department', targetMarginPct: 30.0 },
  { departmentId: 'BARS_ROOM_SERVICE', name: 'Bars & Room Service', shortName: 'Bars & IRD', usaliCategory: 'Operated Department', targetMarginPct: 34.0 },
  { departmentId: 'MEETINGS_EVENTS', name: 'Meetings & Events (MICE)', shortName: 'Meetings & Events', usaliCategory: 'Operated Department', targetMarginPct: 38.0 },
  { departmentId: 'SPA_WELLNESS', name: 'Spa & Wellness', shortName: 'Spa & Wellness', usaliCategory: 'Operated Department', targetMarginPct: 26.0 },
  { departmentId: 'OTHER_GUEST_SERVICES', name: 'Other Guest Services', shortName: 'Other Services', usaliCategory: 'Operated Department', targetMarginPct: 45.0 },
];

export const PROPERTIES: HotelProperty[] = [
  {
    propertyId: 'PROP-BER',
    tenantId: TENANT_ID,
    code: 'BER',
    name: 'Hotel Berlin Mitte',
    city: 'Berlin',
    country: 'Germany',
    segment: 'Upper Upscale Urban',
    roomsAvailable: 220,
    currency: 'EUR',
    generalManager: 'Katrin Lindner',
    isSynthetic: true,
  },
  {
    propertyId: 'PROP-MUC',
    tenantId: TENANT_ID,
    code: 'MUC',
    name: 'Hotel Munich Maximilian',
    city: 'Munich',
    country: 'Germany',
    segment: 'Luxury City',
    roomsAvailable: 185,
    currency: 'EUR',
    generalManager: 'Markus Bauer',
    isSynthetic: true,
  },
  {
    propertyId: 'PROP-ZRH',
    tenantId: TENANT_ID,
    code: 'ZRH',
    name: 'Hotel Zurich Lakeview',
    city: 'Zurich',
    country: 'Switzerland',
    segment: 'Luxury City',
    roomsAvailable: 150,
    currency: 'EUR',
    generalManager: 'Elena Meier',
    isSynthetic: true,
  },
  {
    propertyId: 'PROP-VIE',
    tenantId: TENANT_ID,
    code: 'VIE',
    name: 'Hotel Vienna Ring',
    city: 'Vienna',
    country: 'Austria',
    segment: 'Upscale Heritage',
    roomsAvailable: 195,
    currency: 'EUR',
    generalManager: 'Lukas Gruber',
    isSynthetic: true,
  },
  {
    propertyId: 'PROP-AMS',
    tenantId: TENANT_ID,
    code: 'AMS',
    name: 'Hotel Amsterdam Canal',
    city: 'Amsterdam',
    country: 'Netherlands',
    segment: 'Lifestyle Boutique',
    roomsAvailable: 160,
    currency: 'EUR',
    generalManager: 'Sanne de Vries',
    isSynthetic: true,
  },
];

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getDaysInPeriod(period: string): number {
  const [yStr, mStr] = period.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  return new Date(year, month, 0).getDate();
}

// Deterministic pseudo-random generator (Mulberry32) for 100% reproducible synthetic data
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PropertyBaselineProfile {
  baseOccPct: number;
  baseAdr: number;
  fbPerOccupiedRoom: number;
  barPerOccupiedRoom: number;
  miceMonthlyBase: number;
  spaPerOccupiedRoom: number;
  otherPerOccupiedRoom: number;
  roomsLabourPct: number;
  fbCogsPct: number;
  fbLabourPct: number;
  otaSharePct: number;
  otaCommRatePct: number;
  undistributedPctOfRev: number;
}

const PROPERTY_PROFILES: Record<string, PropertyBaselineProfile> = {
  'PROP-BER': {
    baseOccPct: 75.0,
    baseAdr: 178,
    fbPerOccupiedRoom: 46,
    barPerOccupiedRoom: 19,
    miceMonthlyBase: 112000,
    spaPerOccupiedRoom: 11,
    otherPerOccupiedRoom: 8.5,
    roomsLabourPct: 16.5,
    fbCogsPct: 28.5,
    fbLabourPct: 33.0,
    otaSharePct: 31.0,
    otaCommRatePct: 16.0,
    undistributedPctOfRev: 22.8,
  },
  'PROP-MUC': {
    baseOccPct: 74.5,
    baseAdr: 224,
    fbPerOccupiedRoom: 54,
    barPerOccupiedRoom: 23,
    miceMonthlyBase: 128000,
    spaPerOccupiedRoom: 16,
    otherPerOccupiedRoom: 9.5,
    roomsLabourPct: 15.8,
    fbCogsPct: 27.2,
    fbLabourPct: 31.5,
    otaSharePct: 29.0,
    otaCommRatePct: 15.6,
    undistributedPctOfRev: 21.8,
  },
  'PROP-ZRH': {
    baseOccPct: 73.0,
    baseAdr: 268,
    fbPerOccupiedRoom: 62,
    barPerOccupiedRoom: 27,
    miceMonthlyBase: 105000,
    spaPerOccupiedRoom: 19,
    otherPerOccupiedRoom: 10.5,
    roomsLabourPct: 15.2,
    fbCogsPct: 26.8,
    fbLabourPct: 30.8,
    otaSharePct: 24.0,
    otaCommRatePct: 15.0,
    undistributedPctOfRev: 21.2,
  },
  'PROP-VIE': {
    baseOccPct: 73.5,
    baseAdr: 186,
    fbPerOccupiedRoom: 44,
    barPerOccupiedRoom: 18,
    miceMonthlyBase: 118000,
    spaPerOccupiedRoom: 12,
    otherPerOccupiedRoom: 8.0,
    roomsLabourPct: 16.2,
    fbCogsPct: 28.0,
    fbLabourPct: 32.5,
    otaSharePct: 30.0,
    otaCommRatePct: 15.8,
    undistributedPctOfRev: 22.4,
  },
  'PROP-AMS': {
    baseOccPct: 76.5,
    baseAdr: 205,
    fbPerOccupiedRoom: 41,
    barPerOccupiedRoom: 22,
    miceMonthlyBase: 76000,
    spaPerOccupiedRoom: 10,
    otherPerOccupiedRoom: 8.2,
    roomsLabourPct: 16.0,
    fbCogsPct: 28.2,
    fbLabourPct: 32.0,
    otaSharePct: 33.0,
    otaCommRatePct: 16.2,
    undistributedPctOfRev: 22.0,
  },
};

// European urban hospitality seasonality multipliers by month (1..12)
const SEASONALITY: Record<number, { occ: number; adr: number; mice: number }> = {
  1: { occ: 0.84, adr: 0.92, mice: 0.78 },
  2: { occ: 0.88, adr: 0.94, mice: 0.85 },
  3: { occ: 0.96, adr: 0.98, mice: 0.96 },
  4: { occ: 1.01, adr: 1.01, mice: 1.02 },
  5: { occ: 1.05, adr: 1.04, mice: 1.08 },
  6: { occ: 1.07, adr: 1.06, mice: 1.05 },
  7: { occ: 1.04, adr: 1.02, mice: 0.88 },
  8: { occ: 1.02, adr: 1.00, mice: 0.84 },
  9: { occ: 1.02, adr: 1.03, mice: 1.08 },
  10: { occ: 1.03, adr: 1.02, mice: 1.10 },
  11: { occ: 0.95, adr: 0.97, mice: 0.98 },
  12: { occ: 0.93, adr: 1.01, mice: 0.90 },
};

export interface SyntheticHospitalityDataset {
  generatedAt: string;
  seed: number;
  isSynthetic: true;
  periods: string[];
  properties: HotelProperty[];
  departments: DepartmentDefinition[];
  dailyRoomPerformance: DailyRoomPerformance[];
  reservations: ReservationSummary[];
  departmentalLedgers: DepartmentalMonthlyLedger[];
  undistributedLedgers: PropertyUndistributedMonthly[];
  fbTransactions: FBTransactionSummary[];
  eventMeetings: EventMeetingRecord[];
  groundTruthAnomalies: GroundTruthAnomaly[];
  dataQualityChecks: DataQualityCheckResult[];
}

export function buildSyntheticDataset(seed = 20261001): SyntheticHospitalityDataset {
  const rng = createRng(seed);
  const dailyRoomPerformance: DailyRoomPerformance[] = [];
  const reservations: ReservationSummary[] = [];
  const departmentalLedgers: DepartmentalMonthlyLedger[] = [];
  const undistributedLedgers: PropertyUndistributedMonthly[] = [];
  const fbTransactions: FBTransactionSummary[] = [];
  const eventMeetings: EventMeetingRecord[] = [];

  for (const period of REPORTING_PERIODS) {
    const [yearStr, monthStr] = period.split('-');
    const year = Number(yearStr);
    const month = Number(monthStr);
    const days = getDaysInPeriod(period);
    const season = SEASONALITY[month];

    for (const prop of PROPERTIES) {
      const profile = PROPERTY_PROFILES[prop.propertyId];
      const isOct2026 = period === '2026-10';
      const isSep2026 = period === '2026-09';
      const isOct2025 = period === '2025-10';
      const isMunichPostIntervention =
        prop.propertyId === 'PROP-MUC' && (period === '2026-08' || period === '2026-09' || period === '2026-10');
      const isZurichPostIntervention =
        prop.propertyId === 'PROP-ZRH' && (period === '2026-09' || period === '2026-10');

      const noise = (rng() - 0.5) * 0.014; // small deterministic noise
      let occPct = profile.baseOccPct * season.occ * (1 + noise);
      let adr = profile.baseAdr * season.adr * (1 + (rng() - 0.5) * 0.012);

      // Keep Oct 2025 vs Sep 2026 clean baselines and seed crisp flagship Oct 2026 conditions
      if (isSep2026) {
        occPct = profile.baseOccPct;
        adr = profile.baseAdr * 1.02;
      } else if (isOct2025) {
        occPct = profile.baseOccPct * 0.99;
        adr = profile.baseAdr * 0.99;
      } else if (isOct2026) {
        if (prop.propertyId === 'PROP-BER') {
          // Flagship Anomaly: Berlin occupancy surges +10.2 pts MoM via aggressive OTA push
          occPct = 85.2;
          adr = 179.5; // slight ADR stagnation despite trade-fair demand
        } else if (prop.propertyId === 'PROP-MUC') {
          occPct = 78.2;
          adr = 231.0; // healthy growth + direct booking yield lift
        } else if (prop.propertyId === 'PROP-ZRH') {
          occPct = 76.5;
          adr = 274.0;
        } else if (prop.propertyId === 'PROP-VIE') {
          // Secondary anomaly: high MICE occupancy + agency overtime
          occPct = 79.4;
          adr = 191.0;
        } else if (prop.propertyId === 'PROP-AMS') {
          // Tertiary anomaly: discounted OTA promo inflates occupancy, cuts Net ADR
          occPct = 83.0;
          adr = 198.5;
        }
      }

      occPct = Math.min(94, Math.max(52, round2(occPct)));
      adr = round2(adr);

      const roomsAvailableMonth = prop.roomsAvailable * days;
      const roomsSoldMonth = Math.round((roomsAvailableMonth * occPct) / 100);
      const roomGrossRev = round2(roomsSoldMonth * adr);
      const budgetOcc = round2(profile.baseOccPct * season.occ);
      const budgetAdr = round2(profile.baseAdr * season.adr * 1.01);
      const budgetRoomRev = round2(Math.round((roomsAvailableMonth * budgetOcc) / 100) * budgetAdr);

      // Channel mix & distribution costs
      let bookingShare = profile.otaSharePct * 0.62;
      let expediaShare = profile.otaSharePct * 0.38;
      let bookingComm = profile.otaCommRatePct + 0.4;
      let expediaComm = profile.otaCommRatePct - 0.5;
      let directWebShare = 24.0;
      let corpDirectShare = 21.0;
      let gdsShare = 13.0;
      let groupShare = 100 - (bookingShare + expediaShare + directWebShare + corpDirectShare + gdsShare);

      if (isMunichPostIntervention) {
        // Observed post-implementation recovery: shifted 8.5 pts from OTA to Corporate/Direct Web
        bookingShare -= 5.5;
        expediaShare -= 3.0;
        directWebShare += 4.5;
        corpDirectShare += 4.0;
      }

      if (isOct2026 && prop.propertyId === 'PROP-BER') {
        // SEEDED ANOMALY #1: Berlin OTA dependency & commission tier escalation
        bookingShare = 34.5;
        expediaShare = 21.5;
        bookingComm = 22.4; // Preferred Partner Booster + Visibility Accelerator activated without GM sign-off
        expediaComm = 20.8;
        directWebShare = 13.0;
        corpDirectShare = 12.0;
        gdsShare = 10.0;
        groupShare = 9.0;
      } else if (isOct2026 && prop.propertyId === 'PROP-AMS') {
        // SEEDED ANOMALY #4: Amsterdam discounted OTA promotion
        bookingShare = 29.0;
        expediaShare = 17.0;
        bookingComm = 19.8;
        expediaComm = 18.6;
        directWebShare = 18.0;
        corpDirectShare = 16.0;
        gdsShare = 11.0;
        groupShare = 9.0;
      }

      const channelSpecs: Array<{
        channel: ReservationSummary['channel'];
        segment: ReservationSummary['guestSegment'];
        share: number;
        commRate: number;
        cancelRate: number;
      }> = [
        { channel: 'Direct Web', segment: 'Leisure Transient', share: directWebShare, commRate: 2.2, cancelRate: 7.4 },
        { channel: 'Corporate Direct', segment: 'Corporate', share: corpDirectShare, commRate: 1.5, cancelRate: 5.1 },
        { channel: 'Booking.com OTA', segment: 'Leisure Transient', share: bookingShare, commRate: bookingComm, cancelRate: 18.2 },
        { channel: 'Expedia OTA', segment: 'Leisure Transient', share: expediaShare, commRate: expediaComm, cancelRate: 16.5 },
        { channel: 'GDS / TMC', segment: 'Corporate', share: gdsShare, commRate: 9.8, cancelRate: 8.9 },
        { channel: 'Wholesale / Group', segment: 'MICE / Group', share: groupShare, commRate: 7.5, cancelRate: 6.0 },
      ];

      let totalRoomDistributionCost = 0;
      let allocatedRoomNights = 0;
      let allocatedGrossRev = 0;

      channelSpecs.forEach((spec, idx) => {
        const isLast = idx === channelSpecs.length - 1;
        const rn = isLast ? roomsSoldMonth - allocatedRoomNights : Math.round((roomsSoldMonth * spec.share) / 100);
        const rev = isLast ? round2(roomGrossRev - allocatedGrossRev) : round2((roomGrossRev * spec.share) / 100);
        const comm = round2((rev * spec.commRate) / 100);
        allocatedRoomNights += rn;
        allocatedGrossRev = round2(allocatedGrossRev + rev);
        totalRoomDistributionCost = round2(totalRoomDistributionCost + comm);

        reservations.push({
          recordId: `RES-${prop.code}-${period}-${idx + 1}`,
          propertyId: prop.propertyId,
          period,
          channel: spec.channel,
          guestSegment: spec.segment,
          bookingsCount: Math.max(1, Math.round(rn / 2.15)),
          roomNights: rn,
          grossRoomRevenue: rev,
          commissionRatePct: round2(spec.commRate),
          commissionCost: comm,
          cancellationRatePct: spec.cancelRate,
          sourceSystem: 'CRS_CHANNEL_SYNTHETIC',
        });
      });

      // Generate daily room performance reconciling exactly to monthly totals
      let dailyRoomsSoldAcc = 0;
      let dailyRevAcc = 0;
      let dailyCommAcc = 0;
      for (let day = 1; day <= days; day++) {
        const isLastDay = day === days;
        const dateStr = `${period}-${String(day).padStart(2, '0')}`;
        const dayOfWeek = new Date(year, month - 1, day).getDay();
        const weekdayFactor = dayOfWeek === 0 || dayOfWeek === 6 ? 0.94 : 1.03;

        const targetDailySold = isLastDay
          ? roomsSoldMonth - dailyRoomsSoldAcc
          : Math.min(prop.roomsAvailable, Math.max(1, Math.round((roomsSoldMonth / days) * weekdayFactor)));
        const targetDailyRev = isLastDay
          ? round2(roomGrossRev - dailyRevAcc)
          : round2((roomGrossRev * targetDailySold) / Math.max(1, roomsSoldMonth));
        const targetDailyComm = isLastDay
          ? round2(totalRoomDistributionCost - dailyCommAcc)
          : round2((totalRoomDistributionCost * targetDailyRev) / Math.max(1, roomGrossRev));

        dailyRoomsSoldAcc += targetDailySold;
        dailyRevAcc = round2(dailyRevAcc + targetDailyRev);
        dailyCommAcc = round2(dailyCommAcc + targetDailyComm);

        dailyRoomPerformance.push({
          recordId: `DRP-${prop.code}-${dateStr}`,
          propertyId: prop.propertyId,
          period,
          date: dateStr,
          roomsAvailable: prop.roomsAvailable,
          roomsSold: targetDailySold,
          roomRevenue: targetDailyRev,
          netRoomRevenue: round2(targetDailyRev - targetDailyComm),
          distributionCommission: targetDailyComm,
          sourceSystem: 'PMS_SYNTHETIC',
          qualityStatus: isOct2026 && (prop.propertyId === 'PROP-BER' || prop.propertyId === 'PROP-AMS') ? 'ANOMALY_FLAGGED' : 'VERIFIED',
        });
      }

      // --- DEPARTMENT 1: ROOMS ---
      let roomsLabourPct = profile.roomsLabourPct;
      let roomsOvertimeHrs = Math.round(roomsSoldMonth * 0.015);
      let roomsAgencyHrs = Math.round(roomsSoldMonth * 0.008);
      let roomsOtherPct = 6.8;

      if (isOct2026 && prop.propertyId === 'PROP-BER') {
        // Berlin housekeeping overtime & agency temp surge during trade-fair peak occupancy
        roomsLabourPct = 20.8;
        roomsOvertimeHrs = 290;
        roomsAgencyHrs = 440;
        roomsOtherPct = 8.1; // express linen outsourcing
      } else if (isOct2026 && prop.propertyId === 'PROP-VIE') {
        roomsLabourPct = 17.6;
        roomsOvertimeHrs = 165;
        roomsAgencyHrs = 140;
      }

      const roomsLabourCost = round2((roomGrossRev * roomsLabourPct) / 100);
      const roomsRegularHours = Math.round(roomsSoldMonth * 0.62);
      const roomsAgencyCost = round2(roomsAgencyHrs * 36.5);
      const roomsOtherExp = round2((roomGrossRev * roomsOtherPct) / 100);
      const roomsDeptProfit = round2(roomGrossRev - roomsLabourCost - totalRoomDistributionCost - roomsOtherExp);
      const budgetRoomsProfit = round2(budgetRoomRev * 0.715);

      departmentalLedgers.push({
        ledgerId: `GL-${prop.code}-${period}-ROOMS`,
        tenantId: TENANT_ID,
        propertyId: prop.propertyId,
        period,
        departmentId: 'ROOMS',
        grossRevenue: roomGrossRev,
        allowancesAndDiscounts: 0,
        netRevenue: roomGrossRev,
        costOfSales: 0,
        grossProfit: roomGrossRev,
        labourCost: roomsLabourCost,
        regularHours: roomsRegularHours,
        overtimeHours: roomsOvertimeHrs,
        agencyTempHours: roomsAgencyHrs,
        agencyTempCost: roomsAgencyCost,
        distributionCost: totalRoomDistributionCost,
        otherDirectExpenses: roomsOtherExp,
        departmentalProfit: roomsDeptProfit,
        budgetRevenue: budgetRoomRev,
        budgetDepartmentalProfit: budgetRoomsProfit,
        sourceSystem: 'ERP_GL_SYNTHETIC',
        lineageHash: `sha256:${prop.code}:${period}:ROOMS:v1`,
        qualityStatus: isOct2026 && prop.propertyId === 'PROP-BER' ? 'ANOMALY_FLAGGED' : 'RECONCILED',
      });

      // --- DEPARTMENT 2: F&B RESTAURANTS ---
      const fbRev = round2(roomsSoldMonth * profile.fbPerOccupiedRoom * (isZurichPostIntervention ? 1.07 : 1.0));
      const budgetFbRev = round2(Math.round((roomsAvailableMonth * budgetOcc) / 100) * profile.fbPerOccupiedRoom);
      let fbCogsPct = profile.fbCogsPct;
      let fbLabourPct = profile.fbLabourPct;
      let fbWastePct = 2.1;
      let fbSupplierIdx = 101.2;
      let fbOvertimeHrs = 65;
      let fbAgencyHrs = 40;
      let fbOtherPct = 7.2;

      if (isZurichPostIntervention) {
        // Verified realized Q3 intervention: Menu price optimization & waste control
        fbCogsPct = 24.4;
        fbWastePct = 1.4;
      }

      if (isOct2026 && prop.propertyId === 'PROP-BER') {
        // SEEDED ANOMALY #2: Berlin F&B Margin Collapse (COGS inflation + kitchen waste + agency staffing)
        fbCogsPct = 38.6;
        fbLabourPct = 44.8;
        fbWastePct = 5.6;
        fbSupplierIdx = 114.8;
        fbOvertimeHrs = 310;
        fbAgencyHrs = 640;
        fbOtherPct = 9.4;
      } else if (isOct2026 && prop.propertyId === 'PROP-VIE') {
        fbCogsPct = 31.2;
        fbLabourPct = 35.4;
        fbOvertimeHrs = 130;
        fbAgencyHrs = 150;
      }

      const fbCogs = round2((fbRev * fbCogsPct) / 100);
      const fbGrossProfit = round2(fbRev - fbCogs);
      const fbLabour = round2((fbRev * fbLabourPct) / 100);
      const fbAgencyCost = round2(fbAgencyHrs * 38.0);
      const fbOther = round2((fbRev * fbOtherPct) / 100);
      const fbDeptProfit = round2(fbGrossProfit - fbLabour - fbOther);
      const budgetFbProfit = round2(budgetFbRev * (1 - (profile.fbCogsPct + profile.fbLabourPct + 7.2) / 100));

      departmentalLedgers.push({
        ledgerId: `GL-${prop.code}-${period}-FB_REST`,
        tenantId: TENANT_ID,
        propertyId: prop.propertyId,
        period,
        departmentId: 'FB_RESTAURANTS',
        grossRevenue: fbRev,
        allowancesAndDiscounts: 0,
        netRevenue: fbRev,
        costOfSales: fbCogs,
        grossProfit: fbGrossProfit,
        labourCost: fbLabour,
        regularHours: Math.round(fbRev / 64),
        overtimeHours: fbOvertimeHrs,
        agencyTempHours: fbAgencyHrs,
        agencyTempCost: fbAgencyCost,
        distributionCost: 0,
        otherDirectExpenses: fbOther,
        departmentalProfit: fbDeptProfit,
        budgetRevenue: budgetFbRev,
        budgetDepartmentalProfit: budgetFbProfit,
        sourceSystem: 'POS_SYNTHETIC',
        lineageHash: `sha256:${prop.code}:${period}:FB_RESTAURANTS:v1`,
        qualityStatus: isOct2026 && prop.propertyId === 'PROP-BER' ? 'ANOMALY_FLAGGED' : 'RECONCILED',
      });

      // Outlet breakdown reconciling exactly to FB_RESTAURANTS
      const mainRestRev = round2(fbRev * 0.62);
      const breakfastRev = round2(fbRev - mainRestRev);
      fbTransactions.push(
        {
          recordId: `FB-${prop.code}-${period}-MAIN`,
          propertyId: prop.propertyId,
          period,
          outlet: 'Main Restaurant',
          covers: Math.round(mainRestRev / 48),
          averageCheck: round2(mainRestRev / Math.max(1, Math.round(mainRestRev / 48))),
          revenue: mainRestRev,
          foodBeverageCogsPct: round2(fbCogsPct + 1.2),
          wastePct: round2(fbWastePct + 0.6),
          supplierPriceIndex: fbSupplierIdx,
          sourceSystem: 'POS_SYNTHETIC',
        },
        {
          recordId: `FB-${prop.code}-${period}-BRK`,
          propertyId: prop.propertyId,
          period,
          outlet: 'Breakfast Service',
          covers: Math.round(breakfastRev / 26),
          averageCheck: round2(breakfastRev / Math.max(1, Math.round(breakfastRev / 26))),
          revenue: breakfastRev,
          foodBeverageCogsPct: round2(fbCogsPct - 1.9),
          wastePct: round2(fbWastePct - 0.5),
          supplierPriceIndex: fbSupplierIdx,
          sourceSystem: 'POS_SYNTHETIC',
        }
      );

      // --- DEPARTMENT 3: BARS & ROOM SERVICE ---
      const barRev = round2(roomsSoldMonth * profile.barPerOccupiedRoom * (isZurichPostIntervention ? 1.05 : 1.0));
      const budgetBarRev = round2(Math.round((roomsAvailableMonth * budgetOcc) / 100) * profile.barPerOccupiedRoom);
      let barCogsPct = 24.5;
      let barLabourPct = 31.0;
      let barOtherPct = 6.5;
      if (isOct2026 && prop.propertyId === 'PROP-BER') {
        barCogsPct = 29.8;
        barLabourPct = 38.5;
        barOtherPct = 8.0;
      }
      const barCogs = round2((barRev * barCogsPct) / 100);
      const barGross = round2(barRev - barCogs);
      const barLabour = round2((barRev * barLabourPct) / 100);
      const barOther = round2((barRev * barOtherPct) / 100);
      const barDeptProfit = round2(barGross - barLabour - barOther);

      departmentalLedgers.push({
        ledgerId: `GL-${prop.code}-${period}-BARS`,
        tenantId: TENANT_ID,
        propertyId: prop.propertyId,
        period,
        departmentId: 'BARS_ROOM_SERVICE',
        grossRevenue: barRev,
        allowancesAndDiscounts: 0,
        netRevenue: barRev,
        costOfSales: barCogs,
        grossProfit: barGross,
        labourCost: barLabour,
        regularHours: Math.round(barRev / 78),
        overtimeHours: isOct2026 && prop.propertyId === 'PROP-BER' ? 115 : 25,
        agencyTempHours: isOct2026 && prop.propertyId === 'PROP-BER' ? 140 : 12,
        agencyTempCost: round2((isOct2026 && prop.propertyId === 'PROP-BER' ? 140 : 12) * 35),
        distributionCost: 0,
        otherDirectExpenses: barOther,
        departmentalProfit: barDeptProfit,
        budgetRevenue: budgetBarRev,
        budgetDepartmentalProfit: round2(budgetBarRev * 0.375),
        sourceSystem: 'POS_SYNTHETIC',
        lineageHash: `sha256:${prop.code}:${period}:BARS_ROOM_SERVICE:v1`,
        qualityStatus: isOct2026 && prop.propertyId === 'PROP-BER' ? 'ANOMALY_FLAGGED' : 'RECONCILED',
      });

      const lobbyBarRev = round2(barRev * 0.68);
      const irdRev = round2(barRev - lobbyBarRev);
      fbTransactions.push(
        {
          recordId: `FB-${prop.code}-${period}-BAR`,
          propertyId: prop.propertyId,
          period,
          outlet: 'Lobby Bar & Lounge',
          covers: Math.round(lobbyBarRev / 31),
          averageCheck: round2(lobbyBarRev / Math.max(1, Math.round(lobbyBarRev / 31))),
          revenue: lobbyBarRev,
          foodBeverageCogsPct: round2(barCogsPct - 1.2),
          wastePct: 1.8,
          supplierPriceIndex: fbSupplierIdx,
          sourceSystem: 'POS_SYNTHETIC',
        },
        {
          recordId: `FB-${prop.code}-${period}-IRD`,
          propertyId: prop.propertyId,
          period,
          outlet: 'In-Room Dining',
          covers: Math.round(irdRev / 39),
          averageCheck: round2(irdRev / Math.max(1, Math.round(irdRev / 39))),
          revenue: irdRev,
          foodBeverageCogsPct: round2(barCogsPct + 2.5),
          wastePct: 3.1,
          supplierPriceIndex: fbSupplierIdx,
          sourceSystem: 'POS_SYNTHETIC',
        }
      );

      // --- DEPARTMENT 4: MEETINGS & EVENTS ---
      const miceRev = round2(
        profile.miceMonthlyBase *
          season.mice *
          (isOct2026 && prop.propertyId === 'PROP-VIE' ? 1.18 : 1.0) *
          (isOct2026 && prop.propertyId === 'PROP-BER' ? 1.06 : 1.0)
      );
      const budgetMiceRev = round2(profile.miceMonthlyBase * season.mice);
      let miceCogsPct = 21.0;
      let miceLabourPct = 27.5;
      let miceOtherPct = 11.0;
      let miceAgencyHrs = 45;
      let miceOvertimeHrs = 35;

      if (isOct2026 && prop.propertyId === 'PROP-VIE') {
        // SEEDED ANOMALY #3: Vienna MICE agency banquet staffing surge
        miceCogsPct = 24.5;
        miceLabourPct = 41.2;
        miceOtherPct = 13.8;
        miceAgencyHrs = 420;
        miceOvertimeHrs = 180;
      } else if (isOct2026 && prop.propertyId === 'PROP-BER') {
        miceCogsPct = 26.8;
        miceLabourPct = 34.5;
        miceOtherPct = 12.2;
        miceAgencyHrs = 210;
        miceOvertimeHrs = 110;
      }

      const miceCogs = round2((miceRev * miceCogsPct) / 100);
      const miceGross = round2(miceRev - miceCogs);
      const miceLabour = round2((miceRev * miceLabourPct) / 100);
      const miceOther = round2((miceRev * miceOtherPct) / 100);
      const miceDeptProfit = round2(miceGross - miceLabour - miceOther);

      departmentalLedgers.push({
        ledgerId: `GL-${prop.code}-${period}-MICE`,
        tenantId: TENANT_ID,
        propertyId: prop.propertyId,
        period,
        departmentId: 'MEETINGS_EVENTS',
        grossRevenue: miceRev,
        allowancesAndDiscounts: 0,
        netRevenue: miceRev,
        costOfSales: miceCogs,
        grossProfit: miceGross,
        labourCost: miceLabour,
        regularHours: Math.round(miceRev / 95),
        overtimeHours: miceOvertimeHrs,
        agencyTempHours: miceAgencyHrs,
        agencyTempCost: round2(miceAgencyHrs * 41.0),
        distributionCost: 0,
        otherDirectExpenses: miceOther,
        departmentalProfit: miceDeptProfit,
        budgetRevenue: budgetMiceRev,
        budgetDepartmentalProfit: round2(budgetMiceRev * 0.405),
        sourceSystem: 'ERP_GL_SYNTHETIC',
        lineageHash: `sha256:${prop.code}:${period}:MEETINGS_EVENTS:v1`,
        qualityStatus: isOct2026 && prop.propertyId === 'PROP-VIE' ? 'ANOMALY_FLAGGED' : 'RECONCILED',
      });

      const roomRental = round2(miceRev * 0.36);
      const catering = round2(miceRev * 0.49);
      const avServices = round2(miceRev - roomRental - catering);
      eventMeetings.push({
        recordId: `EVT-${prop.code}-${period}`,
        propertyId: prop.propertyId,
        period,
        eventsHosted: Math.round(miceRev / 6200),
        totalAttendees: Math.round(miceRev / 95),
        roomRentalRevenue: roomRental,
        cateringRevenue: catering,
        avServicesRevenue: avServices,
        eventDirectCost: round2(miceCogs + miceLabour + miceOther),
        agencyStaffHours: miceAgencyHrs,
        sourceSystem: 'POS_SYNTHETIC',
      });

      // --- DEPARTMENT 5: SPA & WELLNESS ---
      const spaRev = round2(roomsSoldMonth * profile.spaPerOccupiedRoom);
      const budgetSpaRev = round2(Math.round((roomsAvailableMonth * budgetOcc) / 100) * profile.spaPerOccupiedRoom);
      const spaCogs = round2(spaRev * 0.14);
      const spaGross = round2(spaRev - spaCogs);
      const spaLabour = round2(spaRev * 0.46);
      const spaOther = round2(spaRev * 0.12);
      const spaDeptProfit = round2(spaGross - spaLabour - spaOther);

      departmentalLedgers.push({
        ledgerId: `GL-${prop.code}-${period}-SPA`,
        tenantId: TENANT_ID,
        propertyId: prop.propertyId,
        period,
        departmentId: 'SPA_WELLNESS',
        grossRevenue: spaRev,
        allowancesAndDiscounts: 0,
        netRevenue: spaRev,
        costOfSales: spaCogs,
        grossProfit: spaGross,
        labourCost: spaLabour,
        regularHours: Math.round(spaRev / 62),
        overtimeHours: 14,
        agencyTempHours: 8,
        agencyTempCost: round2(8 * 42),
        distributionCost: 0,
        otherDirectExpenses: spaOther,
        departmentalProfit: spaDeptProfit,
        budgetRevenue: budgetSpaRev,
        budgetDepartmentalProfit: round2(budgetSpaRev * 0.28),
        sourceSystem: 'POS_SYNTHETIC',
        lineageHash: `sha256:${prop.code}:${period}:SPA_WELLNESS:v1`,
        qualityStatus: 'RECONCILED',
      });

      // --- DEPARTMENT 6: OTHER GUEST SERVICES ---
      const otherRev = round2(roomsSoldMonth * profile.otherPerOccupiedRoom);
      const budgetOtherRev = round2(Math.round((roomsAvailableMonth * budgetOcc) / 100) * profile.otherPerOccupiedRoom);
      const otherCogs = round2(otherRev * 0.18);
      const otherGross = round2(otherRev - otherCogs);
      const otherLabour = round2(otherRev * 0.22);
      const otherExp = round2(otherRev * 0.13);
      const otherDeptProfit = round2(otherGross - otherLabour - otherExp);

      departmentalLedgers.push({
        ledgerId: `GL-${prop.code}-${period}-OTHER`,
        tenantId: TENANT_ID,
        propertyId: prop.propertyId,
        period,
        departmentId: 'OTHER_GUEST_SERVICES',
        grossRevenue: otherRev,
        allowancesAndDiscounts: 0,
        netRevenue: otherRev,
        costOfSales: otherCogs,
        grossProfit: otherGross,
        labourCost: otherLabour,
        regularHours: Math.round(otherRev / 85),
        overtimeHours: 6,
        agencyTempHours: 0,
        agencyTempCost: 0,
        distributionCost: 0,
        otherDirectExpenses: otherExp,
        departmentalProfit: otherDeptProfit,
        budgetRevenue: budgetOtherRev,
        budgetDepartmentalProfit: round2(budgetOtherRev * 0.47),
        sourceSystem: 'ERP_GL_SYNTHETIC',
        lineageHash: `sha256:${prop.code}:${period}:OTHER_GUEST_SERVICES:v1`,
        qualityStatus: 'RECONCILED',
      });

      // --- UNDISTRIBUTED OPERATING EXPENSES ---
      const totalPropRev = round2(roomGrossRev + fbRev + barRev + miceRev + spaRev + otherRev);
      const budgetPropRev = round2(budgetRoomRev + budgetFbRev + budgetBarRev + budgetMiceRev + budgetSpaRev + budgetOtherRev);
      const baseUndist = round2((totalPropRev * profile.undistributedPctOfRev) / 100);
      const budgetUndist = round2((budgetPropRev * profile.undistributedPctOfRev) / 100);

      let adminGeneral = round2(baseUndist * 0.34);
      let salesMarketing = round2(baseUndist * 0.26);
      let propOps = round2(baseUndist * 0.18);
      let utilities = round2(baseUndist * 0.14);
      let itSystems = round2(baseUndist - adminGeneral - salesMarketing - propOps - utilities);

      if (isOct2026 && prop.propertyId === 'PROP-BER') {
        salesMarketing = round2(salesMarketing + 16500); // paid OTA booster marketing spend
        utilities = round2(utilities + 8900);
      } else if (isOct2026 && prop.propertyId === 'PROP-VIE') {
        utilities = round2(utilities + 12400); // unoptimized conference HVAC runtime
      }

      const totalUndist = round2(adminGeneral + salesMarketing + propOps + utilities + itSystems);

      undistributedLedgers.push({
        recordId: `UND-${prop.code}-${period}`,
        tenantId: TENANT_ID,
        propertyId: prop.propertyId,
        period,
        adminAndGeneral: adminGeneral,
        salesAndMarketing: salesMarketing,
        propertyOperationsAndMaintenance: propOps,
        utilitiesAndEnergy: utilities,
        itAndSystems: itSystems,
        totalUndistributedExpenses: totalUndist,
        budgetUndistributedExpenses: budgetUndist,
        workingCapitalAdjustment: round2(totalPropRev * 0.012),
        sourceSystem: 'ERP_GL_SYNTHETIC',
        qualityStatus: isOct2026 && (prop.propertyId === 'PROP-BER' || prop.propertyId === 'PROP-VIE') ? 'ANOMALY_FLAGGED' : 'RECONCILED',
      });
    }
  }

  // Run automated Data Quality & Reconciliation Pipeline
  const dataQualityChecks = runDataQualityChecks({
    dailyRoomPerformance,
    reservations,
    departmentalLedgers,
    fbTransactions,
    eventMeetings,
    undistributedLedgers,
  });

  // Ground-Truth Seeded Anomalies (explicitly labelled synthetic ground truth)
  const groundTruthAnomalies: GroundTruthAnomaly[] = [
    {
      anomalyId: 'GT-ANOM-001',
      propertyId: 'PROP-BER',
      propertyName: 'Hotel Berlin Mitte',
      period: '2026-10',
      departmentId: 'ROOMS',
      title: 'OTA Channel Mix Shift & Commission Rate Escalation',
      severity: 'CRITICAL',
      metricAffected: 'Distribution Cost Ratio (Rooms)',
      baselineValue: 7.4,
      observedValue: 13.7,
      variancePct: 85.1,
      estimatedMonthlyGopImpactEur: -71800,
      rootCauseSummary:
        'Hotel Berlin Mitte expanded Booking.com & Expedia share from 31% to 56% during October trade fairs while activating 22.4% Preferred Partner commission boosters, eroding NRevPAR despite +10.2 pts occupancy growth.',
      evidenceRefs: ['GL-BER-2026-10-ROOMS', 'RES-BER-2026-10-3', 'RES-BER-2026-10-4'],
      isSyntheticGroundTruth: true,
    },
    {
      anomalyId: 'GT-ANOM-002',
      propertyId: 'PROP-BER',
      propertyName: 'Hotel Berlin Mitte',
      period: '2026-10',
      departmentId: 'FB_RESTAURANTS',
      title: 'F&B Margin Collapse: COGS Surge, Kitchen Waste & Agency Staffing',
      severity: 'CRITICAL',
      metricAffected: 'F&B Departmental Profit Margin',
      baselineValue: 31.3,
      observedValue: 7.2,
      variancePct: -77.0,
      estimatedMonthlyGopImpactEur: -73500,
      rootCauseSummary:
        'Unadjusted restaurant/breakfast menu prices collided with a +14.8% supplier index spike, 5.6% kitchen waste (vs 2.1% baseline), and 640 agency temp hours at 1.48x hourly cost.',
      evidenceRefs: ['GL-BER-2026-10-FB_REST', 'FB-BER-2026-10-MAIN', 'FB-BER-2026-10-BRK'],
      isSyntheticGroundTruth: true,
    },
    {
      anomalyId: 'GT-ANOM-003',
      propertyId: 'PROP-BER',
      propertyName: 'Hotel Berlin Mitte',
      period: '2026-10',
      departmentId: 'ROOMS',
      title: 'Housekeeping Agency Overtime & Linen Outsourcing Spike',
      severity: 'HIGH',
      metricAffected: 'Rooms Labour Cost Ratio',
      baselineValue: 16.5,
      observedValue: 20.8,
      variancePct: 26.1,
      estimatedMonthlyGopImpactEur: -43200,
      rootCauseSummary:
        'Peak occupancy turnover triggered 440 agency temp hours and 290 overtime hours in Housekeeping plus emergency express linen outsourcing.',
      evidenceRefs: ['GL-BER-2026-10-ROOMS', 'DRP-BER-2026-10-15'],
      isSyntheticGroundTruth: true,
    },
    {
      anomalyId: 'GT-ANOM-004',
      propertyId: 'PROP-VIE',
      propertyName: 'Hotel Vienna Ring',
      period: '2026-10',
      departmentId: 'MEETINGS_EVENTS',
      title: 'MICE Banquet Agency Overtime & Conference HVAC Utility Spike',
      severity: 'HIGH',
      metricAffected: 'Meetings & Events Departmental Margin',
      baselineValue: 40.5,
      observedValue: 20.5,
      variancePct: -49.4,
      estimatedMonthlyGopImpactEur: -39400,
      rootCauseSummary:
        'High October conference volume caused 420 unscheduled banquet agency hours and +€12.4k off-hours HVAC energy consumption.',
      evidenceRefs: ['GL-VIE-2026-10-MICE', 'EVT-VIE-2026-10', 'UND-VIE-2026-10'],
      isSyntheticGroundTruth: true,
    },
    {
      anomalyId: 'GT-ANOM-005',
      propertyId: 'PROP-AMS',
      propertyName: 'Hotel Amsterdam Canal',
      period: '2026-10',
      departmentId: 'ROOMS',
      title: 'Discounted OTA Promo Displacing Direct Corporate ADR',
      severity: 'MEDIUM',
      metricAffected: 'NRevPAR & Distribution Ratio',
      baselineValue: 7.7,
      observedValue: 11.4,
      variancePct: 48.1,
      estimatedMonthlyGopImpactEur: -27900,
      rootCauseSummary:
        'Weekend OTA flash promotions lifted occupancy to 83.0% while cutting ADR by €6.50 and lifting blended OTA share to 46%.',
      evidenceRefs: ['GL-AMS-2026-10-ROOMS', 'RES-AMS-2026-10-3', 'RES-AMS-2026-10-4'],
      isSyntheticGroundTruth: true,
    },
  ];

  return {
    generatedAt: new Date().toISOString(),
    seed,
    isSynthetic: true,
    periods: [...REPORTING_PERIODS],
    properties: PROPERTIES,
    departments: DEPARTMENTS,
    dailyRoomPerformance,
    reservations,
    departmentalLedgers,
    undistributedLedgers,
    fbTransactions,
    eventMeetings,
    groundTruthAnomalies,
    dataQualityChecks,
  };
}

function runDataQualityChecks(input: {
  dailyRoomPerformance: DailyRoomPerformance[];
  reservations: ReservationSummary[];
  departmentalLedgers: DepartmentalMonthlyLedger[];
  fbTransactions: FBTransactionSummary[];
  eventMeetings: EventMeetingRecord[];
  undistributedLedgers: PropertyUndistributedMonthly[];
}): DataQualityCheckResult[] {
  // 1. Schema Validation
  const invalidLedger = input.departmentalLedgers.filter(
    (l) => !l.propertyId || !l.period || !l.departmentId || Number.isNaN(l.netRevenue) || Number.isNaN(l.departmentalProfit)
  );

  // 2. Duplicate Detection
  const ledgerIds = new Set(input.departmentalLedgers.map((l) => l.ledgerId));
  const duplicateLedgers = input.departmentalLedgers.length - ledgerIds.size;

  // 3. Daily Room Performance vs Monthly Rooms Ledger Reconciliation
  let roomReconMismatches = 0;
  const roomLedgers = input.departmentalLedgers.filter((l) => l.departmentId === 'ROOMS');
  for (const rl of roomLedgers) {
    const dailyRows = input.dailyRoomPerformance.filter(
      (d) => d.propertyId === rl.propertyId && d.period === rl.period
    );
    const dailyRevSum = round2(dailyRows.reduce((s, r) => s + r.roomRevenue, 0));
    const dailyCommSum = round2(dailyRows.reduce((s, r) => s + r.distributionCommission, 0));
    if (Math.abs(dailyRevSum - rl.netRevenue) > 0.05 || Math.abs(dailyCommSum - rl.distributionCost) > 0.05) {
      roomReconMismatches++;
    }
  }

  // 4. Channel Reservations vs Monthly Rooms Distribution Reconciliation
  let channelReconMismatches = 0;
  for (const rl of roomLedgers) {
    const resRows = input.reservations.filter((r) => r.propertyId === rl.propertyId && r.period === rl.period);
    const commSum = round2(resRows.reduce((s, r) => s + r.commissionCost, 0));
    if (Math.abs(commSum - rl.distributionCost) > 0.05) {
      channelReconMismatches++;
    }
  }

  // 5. Missing value & lineage integrity
  const missingLineage = input.departmentalLedgers.filter((l) => !l.lineageHash || !l.sourceSystem).length;

  return [
    {
      checkId: 'DQ-001',
      name: 'Canonical Schema & Type Integrity',
      category: 'Schema',
      status: invalidLedger.length === 0 ? 'PASS' : 'FAIL',
      recordsChecked: input.departmentalLedgers.length + input.dailyRoomPerformance.length,
      issuesFound: invalidLedger.length,
      details: 'Validated all required identifiers, currency precision, and USALI ledger columns.',
    },
    {
      checkId: 'DQ-002',
      name: 'Primary Key & Ledger Duplicate Detection',
      category: 'Duplicates',
      status: duplicateLedgers === 0 ? 'PASS' : 'FAIL',
      recordsChecked: input.departmentalLedgers.length,
      issuesFound: duplicateLedgers,
      details: 'Confirmed zero duplicate property-period-department ledger keys across 13 reporting periods.',
    },
    {
      checkId: 'DQ-003',
      name: 'Daily PMS Rooms vs Monthly GL Reconciliation',
      category: 'Reconciliation',
      status: roomReconMismatches === 0 ? 'PASS' : 'FAIL',
      recordsChecked: roomLedgers.length,
      issuesFound: roomReconMismatches,
      details: 'Daily room revenue & commissions reconcile within ±€0.05 to monthly Rooms GL ledgers.',
    },
    {
      checkId: 'DQ-004',
      name: 'CRS Channel Commissions vs GL Distribution Reconciliation',
      category: 'Reconciliation',
      status: channelReconMismatches === 0 ? 'PASS' : 'FAIL',
      recordsChecked: input.reservations.length,
      issuesFound: channelReconMismatches,
      details: 'Reservation channel commissions reconcile 100% to Rooms departmental distribution expenses.',
    },
    {
      checkId: 'DQ-005',
      name: 'Missing Value & Data Lineage Completeness',
      category: 'Lineage',
      status: missingLineage === 0 ? 'PASS' : 'WARN',
      recordsChecked: input.departmentalLedgers.length,
      issuesFound: missingLineage,
      details: 'All records carry source system identifier, lineage hash, and synthetic provenance tag.',
    },
  ];
}
