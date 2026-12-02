import type {
  DepartmentId,
  DepartmentPerformanceRow,
  FinancialKPIBundle,
  GroundTruthAnomaly,
} from '../../shared/types.ts';
import {
  DEPARTMENTS,
  getDaysInPeriod,
  LATEST_PERIOD,
  PRIOR_PERIOD,
  YOY_PERIOD,
  type SyntheticHospitalityDataset,
} from '../data/syntheticDataset.ts';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function pctChange(current: number, prior: number): number {
  if (Math.abs(prior) < 0.0001) return 0;
  return round2(((current - prior) / Math.abs(prior)) * 100);
}

function getPreviousPeriod(period: string, allPeriods: string[]): string | null {
  const idx = allPeriods.indexOf(period);
  if (idx <= 0) return null;
  return allPeriods[idx - 1];
}

function getYoYPeriod(period: string, allPeriods: string[]): string | null {
  const [y, m] = period.split('-');
  const yoy = `${Number(y) - 1}-${m}`;
  return allPeriods.includes(yoy) ? yoy : null;
}

export interface DetectedAnomaly {
  anomalyId: string;
  propertyId: string;
  propertyName: string;
  period: string;
  departmentId: DepartmentId | 'GROUP';
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  metric: string;
  priorValue: number;
  currentValue: number;
  deltaLabel: string;
  estimatedGopImpactEur: number;
  formulaUsed: string;
  evidenceRef: string;
}

export interface PropertyComparisonRow {
  propertyId: string;
  code: string;
  propertyName: string;
  city: string;
  roomsAvailable: number;
  occupancyPct: number;
  occMomPts: number;
  adr: number;
  revPar: number;
  tRevPar: number;
  nRevPar: number;
  gopPar: number;
  gopParMomPct: number;
  gopParYoyPct: number;
  totalRevenue: number;
  gop: number;
  gopMomEur: number;
  gopMarginPct: number;
  labourRatioPct: number;
  distributionRatioPct: number;
  fbMarginPct: number;
  statusFlag: 'ALERT' | 'WATCH' | 'ON_TRACK';
}

export interface MonthlyTrendPoint {
  period: string;
  label: string;
  occupancyPct: number;
  adr: number;
  revPar: number;
  tRevPar: number;
  nRevPar: number;
  gopPar: number;
  totalRevenue: number;
  gop: number;
  gopMarginPct: number;
  labourRatioPct: number;
  distributionRatioPct: number;
}

export class FinancialIntelligenceEngine {
  private readonly dataset: SyntheticHospitalityDataset;

  constructor(dataset: SyntheticHospitalityDataset) {
    this.dataset = dataset;
  }

  public getDataset(): SyntheticHospitalityDataset {
    return this.dataset;
  }

  /**
   * Authoritative deterministic KPI computation.
   * Never delegates financial math to an LLM.
   */
  public computeKPIs(period: string = LATEST_PERIOD, propertyId: string | null = null): FinancialKPIBundle {
    const core = this.computeRawKPIs(period, propertyId);
    const prevPeriod = getPreviousPeriod(period, this.dataset.periods);
    const yoyPeriod = getYoYPeriod(period, this.dataset.periods);

    const prev = prevPeriod ? this.computeRawKPIs(prevPeriod, propertyId) : null;
    const yoy = yoyPeriod ? this.computeRawKPIs(yoyPeriod, propertyId) : null;

    return {
      ...core,
      momDeltas: prev
        ? {
            occupancyPts: round2(core.occupancyPct - prev.occupancyPct),
            adrPct: pctChange(core.adr, prev.adr),
            revParPct: pctChange(core.revPar, prev.revPar),
            tRevParPct: pctChange(core.tRevPar, prev.tRevPar),
            nRevParPct: pctChange(core.nRevPar, prev.nRevPar),
            gopParPct: pctChange(core.gopPar, prev.gopPar),
            totalRevenuePct: pctChange(core.totalRevenue, prev.totalRevenue),
            gopPct: pctChange(core.gop, prev.gop),
            labourRatioPts: round2(core.labourCostRatioPct - prev.labourCostRatioPct),
            distributionRatioPts: round2(core.distributionCostRatioPct - prev.distributionCostRatioPct),
          }
        : null,
      yoyDeltas: yoy
        ? {
            occupancyPts: round2(core.occupancyPct - yoy.occupancyPct),
            revParPct: pctChange(core.revPar, yoy.revPar),
            tRevParPct: pctChange(core.tRevPar, yoy.tRevPar),
            gopParPct: pctChange(core.gopPar, yoy.gopPar),
            totalRevenuePct: pctChange(core.totalRevenue, yoy.totalRevenue),
            gopPct: pctChange(core.gop, yoy.gop),
          }
        : null,
    };
  }

  private computeRawKPIs(
    period: string,
    propertyId: string | null
  ): Omit<FinancialKPIBundle, 'momDeltas' | 'yoyDeltas'> {
    const daysInPeriod = getDaysInPeriod(period);
    const props = propertyId
      ? this.dataset.properties.filter((p) => p.propertyId === propertyId)
      : this.dataset.properties;

    const propertyName = propertyId
      ? props[0]?.name ?? propertyId
      : 'Aurelia Hospitality Group (5 Properties)';

    const dailyRows = this.dataset.dailyRoomPerformance.filter(
      (d) => d.period === period && (!propertyId || d.propertyId === propertyId)
    );
    const deptRows = this.dataset.departmentalLedgers.filter(
      (l) => l.period === period && (!propertyId || l.propertyId === propertyId)
    );
    const undistRows = this.dataset.undistributedLedgers.filter(
      (u) => u.period === period && (!propertyId || u.propertyId === propertyId)
    );

    const roomsAvailableTotal = dailyRows.reduce((s, r) => s + r.roomsAvailable, 0);
    const roomsSoldTotal = dailyRows.reduce((s, r) => s + r.roomsSold, 0);
    const roomRevenue = round2(dailyRows.reduce((s, r) => s + r.roomRevenue, 0));
    const netRoomRevenue = round2(dailyRows.reduce((s, r) => s + r.netRoomRevenue, 0));

    const totalRevenue = round2(deptRows.reduce((s, l) => s + l.netRevenue, 0));
    const costOfSales = round2(deptRows.reduce((s, l) => s + l.costOfSales, 0));
    const grossProfit = round2(totalRevenue - costOfSales);
    const labourCostTotal = round2(deptRows.reduce((s, l) => s + l.labourCost, 0));
    const distributionCostTotal = round2(deptRows.reduce((s, l) => s + l.distributionCost, 0));
    const otherDirectTotal = round2(deptRows.reduce((s, l) => s + l.otherDirectExpenses, 0));
    const totalDepartmentalExpenses = round2(costOfSales + labourCostTotal + distributionCostTotal + otherDirectTotal);
    const totalDepartmentalProfit = round2(deptRows.reduce((s, l) => s + l.departmentalProfit, 0));

    const undistributedOperatingExpenses = round2(
      undistRows.reduce((s, u) => s + u.totalUndistributedExpenses, 0)
    );
    const workingCapitalAdj = round2(undistRows.reduce((s, u) => s + u.workingCapitalAdjustment, 0));

    // Distinct USALI financial tiers
    const gop = round2(totalDepartmentalProfit - undistributedOperatingExpenses);
    const ffeReserve = round2(totalRevenue * 0.04); // Synthetic-demo assumption: 4% of total revenue; configurable, not a universal USALI-mandated rate.
    const operatingProfit = round2(gop - ffeReserve);
    const operatingCashFlowProxy = round2(operatingProfit + workingCapitalAdj);

    const occupancyPct = roomsAvailableTotal > 0 ? round2((roomsSoldTotal / roomsAvailableTotal) * 100) : 0;
    const adr = roomsSoldTotal > 0 ? round2(roomRevenue / roomsSoldTotal) : 0;
    const revPar = roomsAvailableTotal > 0 ? round2(roomRevenue / roomsAvailableTotal) : 0;
    const tRevPar = roomsAvailableTotal > 0 ? round2(totalRevenue / roomsAvailableTotal) : 0;
    const nRevPar = roomsAvailableTotal > 0 ? round2(netRoomRevenue / roomsAvailableTotal) : 0;
    const gopPar = roomsAvailableTotal > 0 ? round2(gop / roomsAvailableTotal) : 0;

    const gopMarginPct = totalRevenue > 0 ? round2((gop / totalRevenue) * 100) : 0;
    const departmentalProfitMarginPct =
      totalRevenue > 0 ? round2((totalDepartmentalProfit / totalRevenue) * 100) : 0;
    const labourCostRatioPct = totalRevenue > 0 ? round2((labourCostTotal / totalRevenue) * 100) : 0;
    const distributionCostRatioPct =
      roomRevenue > 0 ? round2((distributionCostTotal / roomRevenue) * 100) : 0;

    const budgetTotalRevenue = round2(deptRows.reduce((s, l) => s + l.budgetRevenue, 0));
    const budgetDeptProfit = round2(deptRows.reduce((s, l) => s + l.budgetDepartmentalProfit, 0));
    const budgetUndist = round2(undistRows.reduce((s, u) => s + u.budgetUndistributedExpenses, 0));
    const budgetGop = round2(budgetDeptProfit - budgetUndist);
    const budgetGopPar = roomsAvailableTotal > 0 ? round2(budgetGop / roomsAvailableTotal) : 0;

    return {
      scope: propertyId ? 'PROPERTY' : 'GROUP',
      propertyId,
      propertyName,
      period,
      daysInPeriod,
      roomsAvailableTotal,
      roomsSoldTotal,
      occupancyPct,
      adr,
      revPar,
      tRevPar,
      nRevPar,
      gopPar,
      roomRevenue,
      totalRevenue,
      costOfSales,
      grossProfit,
      totalDepartmentalExpenses,
      totalDepartmentalProfit,
      undistributedOperatingExpenses,
      gop,
      operatingProfit,
      operatingCashFlowProxy,
      gopMarginPct,
      departmentalProfitMarginPct,
      labourCostTotal,
      labourCostRatioPct,
      distributionCostTotal,
      distributionCostRatioPct,
      budgetTotalRevenue,
      budgetGop,
      budgetGopPar,
      revenueVsBudgetPct: pctChange(totalRevenue, budgetTotalRevenue),
      gopVsBudgetPct: pctChange(gop, budgetGop),
    };
  }

  public getDepartmentPerformance(
    period: string = LATEST_PERIOD,
    propertyId: string | null = null
  ): DepartmentPerformanceRow[] {
    const prevPeriod = getPreviousPeriod(period, this.dataset.periods);
    const currRows = this.dataset.departmentalLedgers.filter(
      (l) => l.period === period && (!propertyId || l.propertyId === propertyId)
    );
    const prevRows = prevPeriod
      ? this.dataset.departmentalLedgers.filter(
          (l) => l.period === prevPeriod && (!propertyId || l.propertyId === propertyId)
        )
      : [];

    const totalRev = currRows.reduce((s, l) => s + l.netRevenue, 0);

    return DEPARTMENTS.map((dept) => {
      const items = currRows.filter((r) => r.departmentId === dept.departmentId);
      const prevItems = prevRows.filter((r) => r.departmentId === dept.departmentId);

      const revenue = round2(items.reduce((s, r) => s + r.netRevenue, 0));
      const costOfSales = round2(items.reduce((s, r) => s + r.costOfSales, 0));
      const grossProfit = round2(revenue - costOfSales);
      const labourCost = round2(items.reduce((s, r) => s + r.labourCost, 0));
      const distributionCost = round2(items.reduce((s, r) => s + r.distributionCost, 0));
      const otherDirectExpenses = round2(items.reduce((s, r) => s + r.otherDirectExpenses, 0));
      const departmentalProfit = round2(items.reduce((s, r) => s + r.departmentalProfit, 0));
      const budgetRevenue = round2(items.reduce((s, r) => s + r.budgetRevenue, 0));
      const budgetProfit = round2(items.reduce((s, r) => s + r.budgetDepartmentalProfit, 0));
      const overtimeHours = items.reduce((s, r) => s + r.overtimeHours, 0);
      const agencyTempHours = items.reduce((s, r) => s + r.agencyTempHours, 0);

      const prevRev = round2(prevItems.reduce((s, r) => s + r.netRevenue, 0));
      const prevProfit = round2(prevItems.reduce((s, r) => s + r.departmentalProfit, 0));
      const marginPct = revenue > 0 ? round2((departmentalProfit / revenue) * 100) : 0;
      const prevMarginPct = prevRev > 0 ? round2((prevProfit / prevRev) * 100) : marginPct;

      return {
        departmentId: dept.departmentId,
        departmentName: dept.name,
        revenue,
        revenueContributionPct: totalRev > 0 ? round2((revenue / totalRev) * 100) : 0,
        costOfSales,
        grossProfit,
        labourCost,
        labourRatioPct: revenue > 0 ? round2((labourCost / revenue) * 100) : 0,
        distributionCost,
        distributionRatioPct: revenue > 0 ? round2((distributionCost / revenue) * 100) : 0,
        otherDirectExpenses,
        departmentalProfit,
        departmentalMarginPct: marginPct,
        budgetRevenue,
        budgetProfit,
        profitVsBudgetEur: round2(departmentalProfit - budgetProfit),
        momProfitDeltaEur: round2(departmentalProfit - prevProfit),
        momMarginDeltaPts: round2(marginPct - prevMarginPct),
        overtimeHours,
        agencyTempHours,
      };
    });
  }

  public getPropertyComparison(period: string = LATEST_PERIOD): PropertyComparisonRow[] {
    const prevPeriod = getPreviousPeriod(period, this.dataset.periods);
    return this.dataset.properties.map((prop) => {
      const kpi = this.computeKPIs(period, prop.propertyId);
      const prevKpi = prevPeriod ? this.computeRawKPIs(prevPeriod, prop.propertyId) : null;
      const depts = this.getDepartmentPerformance(period, prop.propertyId);
      const fbDept = depts.find((d) => d.departmentId === 'FB_RESTAURANTS');

      const gopParMomPct = kpi.momDeltas?.gopParPct ?? 0;
      const statusFlag: PropertyComparisonRow['statusFlag'] =
        gopParMomPct <= -10 ? 'ALERT' : gopParMomPct <= -3 ? 'WATCH' : 'ON_TRACK';

      return {
        propertyId: prop.propertyId,
        code: prop.code,
        propertyName: prop.name,
        city: prop.city,
        roomsAvailable: prop.roomsAvailable,
        occupancyPct: kpi.occupancyPct,
        occMomPts: kpi.momDeltas?.occupancyPts ?? 0,
        adr: kpi.adr,
        revPar: kpi.revPar,
        tRevPar: kpi.tRevPar,
        nRevPar: kpi.nRevPar,
        gopPar: kpi.gopPar,
        gopParMomPct,
        gopParYoyPct: kpi.yoyDeltas?.gopParPct ?? 0,
        totalRevenue: kpi.totalRevenue,
        gop: kpi.gop,
        gopMomEur: prevKpi ? round2(kpi.gop - prevKpi.gop) : 0,
        gopMarginPct: kpi.gopMarginPct,
        labourRatioPct: kpi.labourCostRatioPct,
        distributionRatioPct: kpi.distributionCostRatioPct,
        fbMarginPct: fbDept?.departmentalMarginPct ?? 0,
        statusFlag,
      };
    });
  }

  public getMonthlyTrend(propertyId: string | null = null): MonthlyTrendPoint[] {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return this.dataset.periods.map((period) => {
      const kpi = this.computeRawKPIs(period, propertyId);
      const [y, m] = period.split('-');
      return {
        period,
        label: `${monthNames[Number(m) - 1]} ${y.slice(2)}`,
        occupancyPct: kpi.occupancyPct,
        adr: kpi.adr,
        revPar: kpi.revPar,
        tRevPar: kpi.tRevPar,
        nRevPar: kpi.nRevPar,
        gopPar: kpi.gopPar,
        totalRevenue: kpi.totalRevenue,
        gop: kpi.gop,
        gopMarginPct: kpi.gopMarginPct,
        labourRatioPct: kpi.labourCostRatioPct,
        distributionRatioPct: kpi.distributionCostRatioPct,
      };
    });
  }

  public getChannelBreakdown(period: string = LATEST_PERIOD, propertyId: string | null = null) {
    const prevPeriod = getPreviousPeriod(period, this.dataset.periods);
    const curr = this.dataset.reservations.filter(
      (r) => r.period === period && (!propertyId || r.propertyId === propertyId)
    );
    const prev = prevPeriod
      ? this.dataset.reservations.filter(
          (r) => r.period === prevPeriod && (!propertyId || r.propertyId === propertyId)
        )
      : [];

    const channels = Array.from(new Set(curr.map((c) => c.channel)));
    const totalRoomNights = curr.reduce((s, r) => s + r.roomNights, 0);

    return channels.map((channel) => {
      const items = curr.filter((r) => r.channel === channel);
      const prevItems = prev.filter((r) => r.channel === channel);
      const roomNights = items.reduce((s, r) => s + r.roomNights, 0);
      const grossRoomRevenue = round2(items.reduce((s, r) => s + r.grossRoomRevenue, 0));
      const commissionCost = round2(items.reduce((s, r) => s + r.commissionCost, 0));
      const prevComm = round2(prevItems.reduce((s, r) => s + r.commissionCost, 0));
      const avgCommRate = grossRoomRevenue > 0 ? round2((commissionCost / grossRoomRevenue) * 100) : 0;

      return {
        channel,
        roomNights,
        sharePct: totalRoomNights > 0 ? round2((roomNights / totalRoomNights) * 100) : 0,
        grossRoomRevenue,
        commissionCost,
        netRoomRevenue: round2(grossRoomRevenue - commissionCost),
        effectiveCommissionPct: avgCommRate,
        momCommissionDeltaEur: round2(commissionCost - prevComm),
      };
    });
  }

  public getFBOutletBreakdown(period: string = LATEST_PERIOD, propertyId: string | null = null) {
    const rows = this.dataset.fbTransactions.filter(
      (r) => r.period === period && (!propertyId || r.propertyId === propertyId)
    );
    const outlets = Array.from(new Set(rows.map((r) => r.outlet)));
    return outlets.map((outlet) => {
      const items = rows.filter((r) => r.outlet === outlet);
      const revenue = round2(items.reduce((s, r) => s + r.revenue, 0));
      const covers = items.reduce((s, r) => s + r.covers, 0);
      const avgCogs =
        revenue > 0
          ? round2(items.reduce((s, r) => s + r.foodBeverageCogsPct * r.revenue, 0) / revenue)
          : 0;
      const avgWaste =
        revenue > 0
          ? round2(items.reduce((s, r) => s + r.wastePct * r.revenue, 0) / revenue)
          : 0;
      const avgSupplierIdx =
        items.length > 0
          ? round2(items.reduce((s, r) => s + r.supplierPriceIndex, 0) / items.length)
          : 100;

      return {
        outlet,
        covers,
        revenue,
        averageCheck: covers > 0 ? round2(revenue / covers) : 0,
        cogsPct: avgCogs,
        wastePct: avgWaste,
        supplierPriceIndex: avgSupplierIdx,
      };
    });
  }

  /**
   * Deterministic Anomaly Detector (rule + threshold + MoM divergence check)
   */
  public detectAnomalies(period: string = LATEST_PERIOD, propertyId: string | null = null): DetectedAnomaly[] {
    const prevPeriod = getPreviousPeriod(period, this.dataset.periods);
    if (!prevPeriod) return [];

    const anomalies: DetectedAnomaly[] = [];
    const targetProps = propertyId
      ? this.dataset.properties.filter((p) => p.propertyId === propertyId)
      : this.dataset.properties;

    for (const prop of targetProps) {
      const curr = this.computeKPIs(period, prop.propertyId);
      const prev = this.computeRawKPIs(prevPeriod, prop.propertyId);
      const currDepts = this.getDepartmentPerformance(period, prop.propertyId);
      const prevDepts = this.getDepartmentPerformance(prevPeriod, prop.propertyId);

      // 1. Occupancy-Profitability Divergence Check
      if (curr.momDeltas && curr.momDeltas.occupancyPts >= 3.0 && curr.momDeltas.gopParPct <= -5.0) {
        anomalies.push({
          anomalyId: `ANOM-DIV-${prop.code}-${period}`,
          propertyId: prop.propertyId,
          propertyName: prop.name,
          period,
          departmentId: 'GROUP',
          title: `Occupancy-GOPPAR Divergence at ${prop.name}`,
          severity: curr.momDeltas.gopParPct <= -15 ? 'CRITICAL' : 'HIGH',
          metric: 'GOPPAR vs Occupancy',
          priorValue: prev.gopPar,
          currentValue: curr.gopPar,
          deltaLabel: `Occ +${curr.momDeltas.occupancyPts.toFixed(1)} pts / GOPPAR ${curr.momDeltas.gopParPct.toFixed(1)}%`,
          estimatedGopImpactEur: round2(curr.gop - prev.gop),
          formulaUsed: 'GOPPAR = (Departmental Profit - Undistributed Expenses) / Available Room Nights',
          evidenceRef: `GL-${prop.code}-${period}-SUMMARY`,
        });
      }

      // 2. Distribution Cost Ratio Escalation (> +2.0 pts MoM)
      if (curr.momDeltas && curr.momDeltas.distributionRatioPts >= 2.0) {
        const commDelta = round2(curr.distributionCostTotal - prev.distributionCostTotal);
        anomalies.push({
          anomalyId: `ANOM-DIST-${prop.code}-${period}`,
          propertyId: prop.propertyId,
          propertyName: prop.name,
          period,
          departmentId: 'ROOMS',
          title: `OTA Distribution Commission Spike at ${prop.name}`,
          severity: curr.momDeltas.distributionRatioPts >= 4.0 ? 'CRITICAL' : 'HIGH',
          metric: 'Distribution Cost Ratio (% Room Rev)',
          priorValue: prev.distributionCostRatioPct,
          currentValue: curr.distributionCostRatioPct,
          deltaLabel: `+${curr.momDeltas.distributionRatioPts.toFixed(1)} pts (+€${commDelta.toLocaleString('en-US')})`,
          estimatedGopImpactEur: -commDelta,
          formulaUsed: 'Distribution Ratio = Room Distribution Commissions / Gross Room Revenue',
          evidenceRef: `GL-${prop.code}-${period}-ROOMS`,
        });
      }

      // 3. Departmental Margin Collapse (> -5.0 pts MoM)
      for (const d of currDepts) {
        const pd = prevDepts.find((x) => x.departmentId === d.departmentId);
        if (!pd) continue;
        if (d.momMarginDeltaPts <= -5.0 && d.momProfitDeltaEur < -10000) {
          anomalies.push({
            anomalyId: `ANOM-DEPT-${prop.code}-${d.departmentId}-${period}`,
            propertyId: prop.propertyId,
            propertyName: prop.name,
            period,
            departmentId: d.departmentId,
            title: `${d.departmentName} Margin Contraction at ${prop.name}`,
            severity: d.momMarginDeltaPts <= -15 ? 'CRITICAL' : 'HIGH',
            metric: `${d.departmentName} Profit Margin`,
            priorValue: pd.departmentalMarginPct,
            currentValue: d.departmentalMarginPct,
            deltaLabel: `${d.momMarginDeltaPts.toFixed(1)} pts (€${d.momProfitDeltaEur.toLocaleString('en-US')} MoM)`,
            estimatedGopImpactEur: d.momProfitDeltaEur,
            formulaUsed: 'Dept Margin = (Net Revenue - COGS - Labour - Direct Expenses) / Net Revenue',
            evidenceRef: `GL-${prop.code}-${period}-${d.departmentId}`,
          });
        }
      }
    }

    return anomalies.sort((a, b) => a.estimatedGopImpactEur - b.estimatedGopImpactEur);
  }

  /**
   * Computes observed post-implementation ledger variance for completed historical initiatives
   * (Munich Direct-Booking Fencing from 2026-08; Zurich F&B Menu Re-Engineering from 2026-09).
   */
  public getObservedHistoricalOutcome(opportunityId: string): {
    hasObservedData: boolean;
    window: string | null;
    observedCumulativeEur: number | null;
    evidenceBasis: string;
    ledgerRef: string | null;
  } {
    if (opportunityId === 'OPP-MUC-001') {
      // Compare Munich distribution cost ratio in 2026-08..2026-10 vs 2026-05..2026-07 baseline
      const prePeriods = ['2026-05', '2026-06', '2026-07'];
      const postPeriods = ['2026-08', '2026-09', '2026-10'];
      const preAvgRatio =
        prePeriods.reduce((s, p) => s + this.computeRawKPIs(p, 'PROP-MUC').distributionCostRatioPct, 0) /
        prePeriods.length;

      let savings = 0;
      for (const p of postPeriods) {
        const k = this.computeRawKPIs(p, 'PROP-MUC');
        const expectedCommAtOldRatio = (k.roomRevenue * preAvgRatio) / 100;
        savings += expectedCommAtOldRatio - k.distributionCostTotal;
      }
      const realized = round2(savings);
      return {
        hasObservedData: true,
        window: '2026-08 to 2026-10 (3 closed months)',
        observedCumulativeEur: realized,
        evidenceBasis: `Verified from PROP-MUC Rooms GL: Distribution ratio fell from ${round2(preAvgRatio)}% (May–Jul baseline) to ${this.computeRawKPIs('2026-10', 'PROP-MUC').distributionCostRatioPct}% across 3 post-implementation months.`,
        ledgerRef: 'GL-MUC-2026-08..10-ROOMS',
      };
    }

    if (opportunityId === 'OPP-ZRH-001') {
      const prePeriods = ['2026-07', '2026-08'];
      const postPeriods = ['2026-09', '2026-10'];
      const preAvgFbMargin =
        prePeriods.reduce((s, p) => {
          const d = this.getDepartmentPerformance(p, 'PROP-ZRH').find((x) => x.departmentId === 'FB_RESTAURANTS');
          return s + (d?.departmentalMarginPct ?? 0);
        }, 0) / prePeriods.length;

      let profitGain = 0;
      for (const p of postPeriods) {
        const d = this.getDepartmentPerformance(p, 'PROP-ZRH').find((x) => x.departmentId === 'FB_RESTAURANTS');
        if (d) {
          const expectedProfitAtOldMargin = (d.revenue * preAvgFbMargin) / 100;
          profitGain += d.departmentalProfit - expectedProfitAtOldMargin;
        }
      }
      const realized = round2(profitGain);
      return {
        hasObservedData: true,
        window: '2026-09 to 2026-10 (2 closed months)',
        observedCumulativeEur: realized,
        evidenceBasis: `Verified from PROP-ZRH POS & GL: F&B margin rose from ${round2(preAvgFbMargin)}% to ${this.getDepartmentPerformance('2026-10', 'PROP-ZRH').find((x) => x.departmentId === 'FB_RESTAURANTS')?.departmentalMarginPct}% across 2 post-implementation months.`,
        ledgerRef: 'GL-ZRH-2026-09..10-FB_REST',
      };
    }

    return {
      hasObservedData: false,
      window: null,
      observedCumulativeEur: null,
      evidenceBasis: 'No post-implementation monthly close data recorded yet. Forecast only; €0 verified realized.',
      ledgerRef: null,
    };
  }

  public getGroundTruthAnomalies(): GroundTruthAnomaly[] {
    return this.dataset.groundTruthAnomalies;
  }

  public getDefaultComparisonPeriods() {
    return {
      latest: LATEST_PERIOD,
      prior: PRIOR_PERIOD,
      yoy: YOY_PERIOD,
    };
  }
}
