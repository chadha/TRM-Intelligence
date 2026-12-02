import React from 'react';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
} from 'recharts';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import type {
  DepartmentPerformanceRow,
  FinancialKPIBundle,
  ProfitOpportunity,
} from '../../shared/types.ts';
import type { DetectedAnomaly, MonthlyTrendPoint, PropertyComparisonRow } from '../../server/engine/financialEngine.ts';
import { formatEur, formatEurExact, formatPeriodLabel, formatSignedPct } from '../api.ts';
import {
  AnimatedNumber,
  BrassHairline,
  SILK_EASE,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
  TactileButton,
} from './MotionPrimitives.tsx';

export interface CommandCenterPayload {
  period: string;
  propertyId: string | null;
  kpis: FinancialKPIBundle;
  propertyComparison: PropertyComparisonRow[];
  departments: DepartmentPerformanceRow[];
  trend: MonthlyTrendPoint[];
  alerts: DetectedAnomaly[];
  topOpportunities: ProfitOpportunity[];
}

interface CommandCenterViewProps {
  data: CommandCenterPayload | null;
  loading: boolean;
  isDark: boolean;
  onSelectProperty: (propertyId: string | null) => void;
  onNavigateInvestigation: (question?: string) => void;
  onNavigateOpportunities: (opportunityId?: string) => void;
  onNavigateProfitability: (propertyId?: string | null) => void;
}

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  data,
  loading,
  isDark,
  onSelectProperty,
  onNavigateInvestigation,
  onNavigateOpportunities,
  onNavigateProfitability,
}) => {
  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 hotel-surface animate-pulse" />
          ))}
        </div>
        <div className="h-80 hotel-surface animate-pulse" />
      </div>
    );
  }

  const { kpis, propertyComparison, departments, trend, alerts, topOpportunities } = data;
  const gopParDownWhileOccUp =
    kpis.momDeltas && kpis.momDeltas.occupancyPts > 2 && kpis.momDeltas.gopParPct < -4;

  const chartColors = isDark
    ? {
        grid: '#242933',
        axis: '#999389',
        barPrimary: '#D4AF6A',
        barSecondary: '#2C323E',
        lineInk: '#F3EFE6',
        tooltipBg: '#181C24',
        tooltipBorder: '#373E4C',
        tooltipText: '#F3EFE6',
      }
    : {
        grid: '#EAE4D9',
        axis: '#7A7266',
        barPrimary: '#9C722E',
        barSecondary: '#DDD6C9',
        lineInk: '#191714',
        tooltipBg: '#FFFFFF',
        tooltipBorder: '#D2C9BA',
        tooltipText: '#191714',
      };

  const kpiCards = [
    {
      label: 'Total Revenue',
      rawValue: kpis.totalRevenue,
      formatter: (n: number) => formatEur(n, true),
      sub: `Exact ${formatEur(kpis.totalRevenue)}`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.totalRevenuePct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.totalRevenuePct) : '—',
      positive: (kpis.momDeltas?.totalRevenuePct ?? 0) >= 0,
    },
    {
      label: 'Gross Operating Profit',
      rawValue: kpis.gop,
      formatter: (n: number) => formatEur(n, true),
      sub: `Op. Profit ${formatEur(kpis.operatingProfit, true)} · ${kpis.gopMarginPct.toFixed(1)}% GOP`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.gopPct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.gopPct) : '—',
      positive: (kpis.momDeltas?.gopPct ?? 0) >= 0,
    },
    {
      label: 'GOPPAR',
      rawValue: kpis.gopPar,
      formatter: (n: number) => formatEurExact(n),
      sub: `Budget ${formatEurExact(kpis.budgetGopPar)}`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.gopParPct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.gopParPct) : '—',
      positive: (kpis.momDeltas?.gopParPct ?? 0) >= 0,
    },
    {
      label: 'RevPAR',
      rawValue: kpis.revPar,
      formatter: (n: number) => formatEurExact(n),
      sub: `NRevPAR ${formatEurExact(kpis.nRevPar)}`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.revParPct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.revParPct) : '—',
      positive: (kpis.momDeltas?.revParPct ?? 0) >= 0,
    },
    {
      label: 'TRevPAR',
      rawValue: kpis.tRevPar,
      formatter: (n: number) => formatEurExact(n),
      sub: `ADR ${formatEurExact(kpis.adr)}`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.tRevParPct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.tRevParPct) : '—',
      positive: (kpis.momDeltas?.tRevParPct ?? 0) >= 0,
    },
    {
      label: 'Occupancy',
      rawValue: kpis.occupancyPct,
      formatter: (n: number) => `${n.toFixed(1)}%`,
      sub: `${kpis.roomsSoldTotal.toLocaleString('en-US')} / ${kpis.roomsAvailableTotal.toLocaleString('en-US')} nights`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.occupancyPts, ' pts') : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.occupancyPts, ' pts') : '—',
      positive: (kpis.momDeltas?.occupancyPts ?? 0) >= 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Divergence Callout when Occupancy rises while GOPPAR declines */}
      {gopParDownWhileOccUp && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: SILK_EASE }}
          className="hotel-surface p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
          style={{
            borderColor: 'var(--signal-loss-border)',
            backgroundColor: 'var(--bg-elevated)',
          }}
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--signal-loss)]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Profitability Anomaly Detected</span>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                ·
              </span>
              <span>{formatPeriodLabel(kpis.period)}</span>
              <span className="text-[var(--border-strong)]" aria-hidden="true">
                ·
              </span>
              <span>{kpis.propertyName}</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-snug">
              Occupancy rose {formatSignedPct(kpis.momDeltas!.occupancyPts, ' pts')} MoM and revenue grew{' '}
              {formatSignedPct(kpis.momDeltas!.totalRevenuePct)}, yet GOPPAR declined{' '}
              <span className="italic text-[var(--signal-loss)]">
                {formatSignedPct(kpis.momDeltas!.gopParPct)}
              </span>
              .
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-3xl">
              Operating costs, OTA distribution commissions (+{kpis.momDeltas!.distributionRatioPts.toFixed(1)} pts),
              and F&amp;B prime costs are eroding incremental volume. Run a multi-agent investigation to isolate root
              causes and quantify recovery actions.
            </p>
          </div>
          <TactileButton
            type="button"
            variant="primary"
            onClick={() =>
              onNavigateInvestigation(
                kpis.propertyId
                  ? `Why did ${kpis.propertyName}'s GOPPAR decline while occupancy increased, and what should I do?`
                  : 'Why did our profitability decline this month despite increasing occupancy, and what should I do?'
              )
            }
            className="px-5 py-2.5 text-sm"
          >
            <span>Investigate Root Cause</span>
            <ArrowRight className="w-4 h-4" />
          </TactileButton>
        </motion.div>
      )}

      {/* 6-Column Primary KPI Strip with Chronograph Number Roll-Up */}
      <motion.div
        variants={STAGGER_CONTAINER}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4"
      >
        {kpiCards.map((card) => (
          <motion.div
            key={card.label}
            variants={STAGGER_ITEM}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.18, ease: SILK_EASE }}
            className="hotel-surface hotel-surface-interactive p-4 flex flex-col justify-between"
          >
            <div className="text-xs font-medium text-[var(--text-muted)]">{card.label}</div>
            <div className="mt-2.5 text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
              <AnimatedNumber value={card.rawValue} formatter={card.formatter} />
            </div>
            <div
              className="mt-1 text-xs text-[var(--text-muted)] font-mono tabular-nums truncate"
              title={card.sub}
            >
              {card.sub}
            </div>
            <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-mono tabular-nums">
              <span
                className={
                  card.positive ? 'text-[var(--signal-gain)] font-medium' : 'text-[var(--signal-loss)] font-medium'
                }
              >
                MoM {card.mom}
              </span>
              <span className="text-[var(--text-muted)]">YoY {card.yoy}</span>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <BrassHairline />

      {/* Main Analytics Row: 13-Month Occupancy vs GOPPAR Divergence + Revenue by Department */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08, ease: SILK_EASE }}
          className="xl:col-span-7 hotel-surface p-5"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                13-Month Occupancy vs. GOPPAR Divergence
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {kpis.propertyName} · Synthetic USALI ledger · Tracks volume growth against per-room operating profit
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] shrink-0">
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs inline-block"
                  style={{ backgroundColor: chartColors.barPrimary }}
                />
                GOPPAR (€)
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-3 h-0.5 inline-block"
                  style={{ backgroundColor: chartColors.lineInk }}
                />
                Occupancy (%)
              </span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: chartColors.axis }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: chartColors.axis }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `€${v}`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[55, 95]}
                  tick={{ fontSize: 11, fill: chartColors.axis }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    borderColor: chartColors.tooltipBorder,
                    color: chartColors.tooltipText,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="gopPar"
                  name="GOPPAR (€)"
                  fill={chartColors.barPrimary}
                  radius={[3, 3, 0, 0]}
                  maxBarSize={24}
                  animationDuration={520}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="occupancyPct"
                  name="Occupancy (%)"
                  stroke={chartColors.lineInk}
                  strokeWidth={2}
                  dot={{ r: 3, fill: chartColors.lineInk }}
                  animationDuration={640}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.14, ease: SILK_EASE }}
          className="xl:col-span-5 hotel-surface p-5"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Revenue &amp; Profit by Department
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {formatPeriodLabel(kpis.period)} · Operated departmental revenue vs. profit (€)
              </p>
            </div>
            <button
              onClick={() => onNavigateProfitability(kpis.propertyId)}
              className="text-xs font-medium text-[var(--accent-brass)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Full P&amp;L
            </button>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={departments.map((d) => ({
                  name: d.departmentName.split(' ')[0],
                  fullName: d.departmentName,
                  revenue: d.revenue,
                  profit: d.departmentalProfit,
                }))}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: chartColors.axis }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatEur(v, true)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={76}
                  tick={{ fontSize: 11, fill: chartColors.axis }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => formatEur(Number(value))}
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    borderColor: chartColors.tooltipBorder,
                    color: chartColors.tooltipText,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill={chartColors.barSecondary}
                  radius={[0, 3, 3, 0]}
                  barSize={12}
                  animationDuration={500}
                />
                <Bar
                  dataKey="profit"
                  name="Dept Profit"
                  fill={chartColors.barPrimary}
                  radius={[0, 3, 3, 0]}
                  barSize={12}
                  animationDuration={580}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Profitability by Property Ledger Table */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.18, ease: SILK_EASE }}
        className="hotel-surface overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Profitability by Property
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Select any hotel row to isolate property-level metrics and departmental variances
            </p>
          </div>
          {kpis.propertyId && (
            <button
              onClick={() => onSelectProperty(null)}
              className="text-xs font-medium text-[var(--accent-brass)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset to All 5 Properties
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-muted)]">
                <th className="text-left py-2.5 px-5">Property</th>
                <th className="text-right py-2.5 px-3">Occ %</th>
                <th className="text-right py-2.5 px-3">Occ MoM</th>
                <th className="text-right py-2.5 px-3">RevPAR</th>
                <th className="text-right py-2.5 px-3">NRevPAR</th>
                <th className="text-right py-2.5 px-3">GOPPAR</th>
                <th className="text-right py-2.5 px-3">GOPPAR MoM</th>
                <th className="text-right py-2.5 px-3">GOP (€)</th>
                <th className="text-right py-2.5 px-3">Dist %</th>
                <th className="text-right py-2.5 px-3">F&amp;B Margin</th>
                <th className="text-right py-2.5 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {propertyComparison.map((row) => {
                const isSelected = kpis.propertyId === row.propertyId;
                return (
                  <tr
                    key={row.propertyId}
                    onClick={() => onSelectProperty(isSelected ? null : row.propertyId)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <td className="py-3 px-5">
                      <div className="font-medium text-[var(--text-primary)]">{row.propertyName}</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {row.city} · {row.roomsAvailable} rooms
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                      {row.occupancyPct.toFixed(1)}%
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums ${
                        row.occMomPts >= 0 ? 'text-[var(--signal-gain)]' : 'text-[var(--signal-loss)]'
                      }`}
                    >
                      {formatSignedPct(row.occMomPts, ' pts')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {formatEurExact(row.revPar)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {formatEurExact(row.nRevPar)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                      {formatEurExact(row.gopPar)}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums font-medium ${
                        row.gopParMomPct < -5
                          ? 'text-[var(--signal-loss)]'
                          : row.gopParMomPct < 0
                            ? 'text-[var(--signal-warn)]'
                            : 'text-[var(--signal-gain)]'
                      }`}
                    >
                      {formatSignedPct(row.gopParMomPct)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                      {formatEur(row.gop)}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums ${
                        row.distributionRatioPct > 10
                          ? 'text-[var(--signal-loss)] font-medium'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {row.distributionRatioPct.toFixed(1)}%
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums ${
                        row.fbMarginPct < 15
                          ? 'text-[var(--signal-loss)] font-medium'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {row.fbMarginPct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-5 text-right text-xs font-medium whitespace-nowrap">
                      {row.statusFlag === 'ALERT' && (
                        <span className="text-[var(--signal-loss)]">Critical Alert</span>
                      )}
                      {row.statusFlag === 'WATCH' && <span className="text-[var(--signal-warn)]">Watch</span>}
                      {row.statusFlag === 'ON_TRACK' && (
                        <span className="text-[var(--signal-gain)]">On Track</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Bottom Split: Financial Alerts & Highest-Priority Opportunities */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Financial Alerts */}
        <div className="hotel-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">Financial Alerts</h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Deterministic anomalies detected in {formatPeriodLabel(kpis.period)}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">{alerts.length} active</span>
          </div>
          {alerts.length === 0 ? (
            <div className="p-6 text-sm text-[var(--text-muted)]">
              No threshold anomalies detected for the selected property and reporting period.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {alerts.slice(0, 5).map((alert) => (
                <div
                  key={alert.anomalyId}
                  className="px-5 py-3.5 hover:bg-[var(--bg-hover)] transition-colors flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-medium ${
                          alert.severity === 'CRITICAL'
                            ? 'text-[var(--signal-loss)]'
                            : 'text-[var(--signal-warn)]'
                        }`}
                      >
                        {alert.severity === 'CRITICAL' ? 'Critical' : 'High'}
                      </span>
                      <span className="text-[var(--border-strong)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[var(--text-secondary)]">{alert.propertyName}</span>
                      <span className="text-[var(--border-strong)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-[var(--text-muted)]">{alert.evidenceRef}</span>
                    </div>
                    <div className="mt-1 text-sm font-medium text-[var(--text-primary)]">{alert.title}</div>
                    <div className="mt-0.5 text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                      {alert.deltaLabel}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-mono tabular-nums font-semibold text-[var(--signal-loss)]">
                      {formatEur(alert.estimatedGopImpactEur)}
                    </div>
                    <button
                      onClick={() =>
                        onNavigateInvestigation(
                          `Why did ${alert.propertyName} experience ${alert.title.toLowerCase()} in ${alert.period}, and what should we do?`
                        )
                      }
                      className="mt-1 text-xs font-medium text-[var(--accent-brass)] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Investigate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Highest-Priority Opportunities */}
        <div className="hotel-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Highest-Priority Opportunities
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Ranked by expected GOP recovery, confidence, and realization speed
              </p>
            </div>
            <button
              onClick={() => onNavigateOpportunities()}
              className="text-xs font-medium text-[var(--accent-brass)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {topOpportunities.map((opp) => (
              <div
                key={opp.opportunityId}
                onClick={() => onNavigateOpportunities(opp.opportunityId)}
                className="px-5 py-3.5 hover:bg-[var(--bg-hover)] cursor-pointer flex items-start justify-between gap-4 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span className="font-mono text-[var(--text-secondary)]">{opp.opportunityId}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.propertyName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.timeToRealizeDays}d</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        opp.status === 'APPROVED' || opp.status === 'MEASURED'
                          ? 'text-[var(--signal-gain)] font-medium'
                          : opp.status === 'REJECTED'
                            ? 'text-[var(--text-muted)]'
                            : 'text-[var(--accent-brass)] font-medium'
                      }
                    >
                      {opp.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-[var(--text-primary)] truncate">{opp.title}</div>
                  <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                    Confidence {opp.confidencePct}% · Effort {opp.implementationEffort} · Risk {opp.riskLevel}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-mono tabular-nums font-semibold text-[var(--signal-gain)]">
                    +{formatEur(opp.expectedMonthlyImpactEur)}/mo
                  </div>
                  <div className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                    {formatEur(opp.expectedAnnualizedImpactEur)}/yr
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
