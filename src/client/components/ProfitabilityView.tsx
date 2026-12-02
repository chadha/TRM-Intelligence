import React from 'react';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import type {
  DepartmentDefinition,
  DepartmentPerformanceRow,
  FinancialKPIBundle,
} from '../../shared/types.ts';
import type { MonthlyTrendPoint, PropertyComparisonRow } from '../../server/engine/financialEngine.ts';
import { formatEur, formatEurExact, formatPeriodLabel, formatSignedPct } from '../api.ts';
import { BrassHairline, SILK_EASE, SilkSegmentedControl } from './MotionPrimitives.tsx';

export interface ProfitabilityPayload {
  period: string;
  propertyId: string | null;
  departmentFilter: string;
  kpis: FinancialKPIBundle;
  departments: DepartmentPerformanceRow[];
  allDepartments: DepartmentPerformanceRow[];
  properties: PropertyComparisonRow[];
  trend: MonthlyTrendPoint[];
  channels: Array<{
    channel: string;
    roomNights: number;
    sharePct: number;
    grossRoomRevenue: number;
    commissionCost: number;
    netRoomRevenue: number;
    effectiveCommissionPct: number;
    momCommissionDeltaEur: number;
  }>;
  fbOutlets: Array<{
    outlet: string;
    covers: number;
    revenue: number;
    averageCheck: number;
    cogsPct: number;
    wastePct: number;
    supplierPriceIndex: number;
  }>;
}

interface ProfitabilityViewProps {
  data: ProfitabilityPayload | null;
  loading: boolean;
  isDark: boolean;
  departmentDefinitions: DepartmentDefinition[];
  departmentFilter: string;
  onChangeDepartmentFilter: (deptId: string) => void;
  onSelectProperty: (propertyId: string | null) => void;
}

export const ProfitabilityView: React.FC<ProfitabilityViewProps> = ({
  data,
  loading,
  isDark,
  departmentDefinitions,
  departmentFilter,
  onChangeDepartmentFilter,
}) => {
  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-24 hotel-surface animate-pulse" />
        <div className="h-96 hotel-surface animate-pulse" />
      </div>
    );
  }

  const { kpis, departments, trend, channels, fbOutlets } = data;

  // Use CSS custom properties directly so charts stay synced with Heritage Ivory and Midnight Navy
  void isDark;
  const chartColors = {
    grid: 'var(--chart-grid)',
    axis: 'var(--chart-axis)',
    gopMargin: 'var(--chart-bar-primary)',
    labourRatio: 'var(--chart-line-ink)',
    distRatio: 'var(--chart-line-alert)',
    tooltipBg: 'var(--chart-tooltip-bg)',
    tooltipBorder: 'var(--chart-tooltip-border)',
    tooltipText: 'var(--text-primary)',
  };

  const deptOptions = [
    { id: 'ALL', label: 'All Departments' },
    ...departmentDefinitions.map((d) => ({ id: d.departmentId, label: d.shortName })),
  ];

  // Explicit USALI Profit Waterfall (never conflating Revenue, Gross Profit, Dept Profit, GOP, Op Profit, Cash Flow)
  const usaliTiers = [
    {
      tier: 'Total Net Revenue',
      amount: kpis.totalRevenue,
      pctOfRev: 100.0,
      budget: kpis.budgetTotalRevenue,
      variance: kpis.totalRevenue - kpis.budgetTotalRevenue,
      note: 'Sum of 6 operated hospitality departments',
    },
    {
      tier: 'Gross Profit (after Cost of Sales)',
      amount: kpis.grossProfit,
      pctOfRev: kpis.totalRevenue > 0 ? (kpis.grossProfit / kpis.totalRevenue) * 100 : 0,
      budget: null,
      variance: null,
      note: `Net Revenue minus €${Math.round(kpis.costOfSales).toLocaleString('en-US')} COGS`,
    },
    {
      tier: 'Total Departmental Profit',
      amount: kpis.totalDepartmentalProfit,
      pctOfRev: kpis.departmentalProfitMarginPct,
      budget: null,
      variance: null,
      note: `After Labour (€${Math.round(kpis.labourCostTotal).toLocaleString('en-US')}), Distribution (€${Math.round(kpis.distributionCostTotal).toLocaleString('en-US')}), & Direct Exp`,
    },
    {
      tier: 'Gross Operating Profit (GOP)',
      amount: kpis.gop,
      pctOfRev: kpis.gopMarginPct,
      budget: kpis.budgetGop,
      variance: kpis.gop - kpis.budgetGop,
      note: `Departmental Profit minus €${Math.round(kpis.undistributedOperatingExpenses).toLocaleString('en-US')} Undistributed OpEx`,
    },
    {
      tier: 'Operating Profit (Net of 4% FF&E Reserve)',
      amount: kpis.operatingProfit,
      pctOfRev: kpis.totalRevenue > 0 ? (kpis.operatingProfit / kpis.totalRevenue) * 100 : 0,
      budget: null,
      variance: null,
      note: 'GOP minus 4.0% synthetic FF&E capital replacement reserve',
    },
    {
      tier: 'Operating Cash Flow Proxy',
      amount: kpis.operatingCashFlowProxy,
      pctOfRev: kpis.totalRevenue > 0 ? (kpis.operatingCashFlowProxy / kpis.totalRevenue) * 100 : 0,
      budget: null,
      variance: null,
      note: 'Operating Profit adjusted for monthly working-capital timing',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Department Filter Bar with Silk Sliding Segment */}
      <div className="hotel-surface p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Profitability Intelligence · {kpis.propertyName}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {formatPeriodLabel(kpis.period)} · USALI 12th Ed. departmental margins, cost structure, and budget variance
          </p>
        </div>
        <SilkSegmentedControl
          layoutGroupId="profitability-dept-tabs"
          options={deptOptions}
          value={departmentFilter}
          onChange={onChangeDepartmentFilter}
        />
      </div>

      {/* USALI Profit Hierarchy + Cost Ratio Trend */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: SILK_EASE }}
          className="xl:col-span-7 hotel-surface overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              USALI Profit Waterfall &amp; Budget Variance
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Strict accounting separation across Revenue, Gross Profit, Departmental Profit, GOP, Operating Profit, and
              Cash Flow
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-muted)]">
                  <th className="text-left py-2.5 px-5">Financial Tier</th>
                  <th className="text-right py-2.5 px-3">Actual (€)</th>
                  <th className="text-right py-2.5 px-3">% Rev</th>
                  <th className="text-right py-2.5 px-5">vs. Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {usaliTiers.map((row) => (
                  <tr
                    key={row.tier}
                    className={
                      row.tier.includes('(GOP)')
                        ? 'bg-[var(--accent-soft)] font-medium'
                        : 'hover:bg-[var(--bg-hover)] transition-colors'
                    }
                  >
                    <td className="py-3 px-5">
                      <div className="text-[var(--text-primary)]">{row.tier}</div>
                      <div className="text-xs text-[var(--text-muted)]">{row.note}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                      {formatEur(row.amount)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {row.pctOfRev.toFixed(1)}%
                    </td>
                    <td
                      className={`py-3 px-5 text-right font-mono tabular-nums ${
                        row.variance === null
                          ? 'text-[var(--text-muted)]'
                          : row.variance >= 0
                            ? 'text-[var(--signal-gain)]'
                            : 'text-[var(--signal-loss)] font-medium'
                      }`}
                    >
                      {row.variance === null
                        ? '—'
                        : `${row.variance >= 0 ? '+' : ''}${formatEur(row.variance)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.08, ease: SILK_EASE }}
          className="xl:col-span-5 hotel-surface p-5"
        >
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Cost &amp; Margin Ratio Trends (13 Months)
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                GOP Margin % vs. Labour Cost Ratio % vs. Room Distribution Ratio %
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 inline-block" style={{ backgroundColor: chartColors.gopMargin }} />
                GOP Margin
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 inline-block" style={{ backgroundColor: chartColors.labourRatio }} />
                Labour
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 inline-block" style={{ backgroundColor: chartColors.distRatio }} />
                Dist.
              </span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: chartColors.axis }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: chartColors.axis }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  formatter={(v: unknown) => `${Number(v).toFixed(1)}%`}
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    borderColor: chartColors.tooltipBorder,
                    color: chartColors.tooltipText,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="gopMarginPct"
                  name="GOP Margin %"
                  stroke={chartColors.gopMargin}
                  strokeWidth={2}
                  dot={false}
                  animationDuration={540}
                />
                <Line
                  type="monotone"
                  dataKey="labourRatioPct"
                  name="Labour Ratio %"
                  stroke={chartColors.labourRatio}
                  strokeWidth={2}
                  dot={false}
                  animationDuration={620}
                />
                <Line
                  type="monotone"
                  dataKey="distributionRatioPct"
                  name="Distribution Ratio %"
                  stroke={chartColors.distRatio}
                  strokeWidth={2}
                  dot={false}
                  animationDuration={700}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <BrassHairline />

      {/* Department-Level P&L Performance Table */}
      <div className="hotel-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
          <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Departmental Financial Performance &amp; Labour Productivity
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Revenue contribution, COGS, labour cost ratios, agency/overtime hours, and budget profit variance
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-muted)]">
                <th className="text-left py-2.5 px-5">Department</th>
                <th className="text-right py-2.5 px-3">Revenue</th>
                <th className="text-right py-2.5 px-3">Mix %</th>
                <th className="text-right py-2.5 px-3">COGS</th>
                <th className="text-right py-2.5 px-3">Labour (%)</th>
                <th className="text-right py-2.5 px-3">Agency / OT Hrs</th>
                <th className="text-right py-2.5 px-3">Dept Profit</th>
                <th className="text-right py-2.5 px-3">Margin %</th>
                <th className="text-right py-2.5 px-3">MoM Margin</th>
                <th className="text-right py-2.5 px-5">vs. Budget</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {departments.map((d) => (
                <tr key={d.departmentId} className="hover:bg-[var(--bg-hover)] transition-colors">
                  <td className="py-3 px-5 font-medium text-[var(--text-primary)]">{d.departmentName}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                    {formatEur(d.revenue)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                    {d.revenueContributionPct.toFixed(1)}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                    {formatEur(d.costOfSales)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                    {d.labourRatioPct.toFixed(1)}%
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                      d.agencyTempHours > 250
                        ? 'text-[var(--signal-loss)] font-medium'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {d.agencyTempHours} / {d.overtimeHours}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-[var(--text-primary)]">
                    {formatEur(d.departmentalProfit)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                    {d.departmentalMarginPct.toFixed(1)}%
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                      d.momMarginDeltaPts <= -4
                        ? 'text-[var(--signal-loss)] font-medium'
                        : d.momMarginDeltaPts >= 0
                          ? 'text-[var(--signal-gain)]'
                          : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {formatSignedPct(d.momMarginDeltaPts, ' pts')}
                  </td>
                  <td
                    className={`py-3 px-5 text-right font-mono tabular-nums ${
                      d.profitVsBudgetEur < -10000
                        ? 'text-[var(--signal-loss)] font-medium'
                        : d.profitVsBudgetEur >= 0
                          ? 'text-[var(--signal-gain)]'
                          : 'text-[var(--signal-warn)]'
                    }`}
                  >
                    {d.profitVsBudgetEur >= 0 ? '+' : ''}
                    {formatEur(d.profitVsBudgetEur)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Distribution Channel Analysis + F&B Outlet Prime Cost Audit */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="hotel-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Distribution Channel &amp; Commission Analysis
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Gross vs. Net Room Revenue and commission cost delta by booking channel
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-muted)]">
                  <th className="text-left py-2.5 px-5">Channel</th>
                  <th className="text-right py-2.5 px-3">Share</th>
                  <th className="text-right py-2.5 px-3">Gross Rev</th>
                  <th className="text-right py-2.5 px-3">Comm %</th>
                  <th className="text-right py-2.5 px-5">Comm (€)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {channels.map((c) => (
                  <tr key={c.channel} className="hover:bg-[var(--bg-hover)] transition-colors">
                    <td className="py-2.5 px-5 font-medium text-[var(--text-primary)]">{c.channel}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {c.sharePct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {formatEur(c.grossRoomRevenue)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums ${
                        c.effectiveCommissionPct > 18
                          ? 'text-[var(--signal-loss)] font-medium'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {c.effectiveCommissionPct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[var(--text-primary)]">
                      {formatEur(c.commissionCost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="hotel-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              F&amp;B Outlet COGS, Waste &amp; Supplier Index
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              POS outlet unit economics (Policy guardrails: COGS &lt;29.5%, Kitchen Waste &lt;3.0%)
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-muted)]">
                  <th className="text-left py-2.5 px-5">Outlet</th>
                  <th className="text-right py-2.5 px-3">Covers</th>
                  <th className="text-right py-2.5 px-3">Avg Check</th>
                  <th className="text-right py-2.5 px-3">COGS %</th>
                  <th className="text-right py-2.5 px-5">Waste %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {fbOutlets.map((o) => (
                  <tr key={o.outlet} className="hover:bg-[var(--bg-hover)] transition-colors">
                    <td className="py-2.5 px-5 font-medium text-[var(--text-primary)]">{o.outlet}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {o.covers.toLocaleString('en-US')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {formatEurExact(o.averageCheck)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums ${
                        o.cogsPct > 32
                          ? 'text-[var(--signal-loss)] font-medium'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {o.cogsPct.toFixed(1)}%
                    </td>
                    <td
                      className={`py-2.5 px-5 text-right font-mono tabular-nums ${
                        o.wastePct > 3.5
                          ? 'text-[var(--signal-loss)] font-medium'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {o.wastePct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
