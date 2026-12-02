import React from 'react';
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
  onSelectProperty: (propertyId: string | null) => void;
  onNavigateInvestigation: (question?: string) => void;
  onNavigateOpportunities: (opportunityId?: string) => void;
  onNavigateProfitability: (propertyId?: string | null) => void;
}

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  data,
  loading,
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
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-lg animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-white border border-slate-200 rounded-lg animate-pulse" />
      </div>
    );
  }

  const { kpis, propertyComparison, departments, trend, alerts, topOpportunities } = data;
  const gopParDownWhileOccUp =
    kpis.momDeltas && kpis.momDeltas.occupancyPts > 2 && kpis.momDeltas.gopParPct < -4;

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatEur(kpis.totalRevenue, true),
      sub: `Exact ${formatEur(kpis.totalRevenue)}`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.totalRevenuePct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.totalRevenuePct) : '—',
      positive: (kpis.momDeltas?.totalRevenuePct ?? 0) >= 0,
    },
    {
      label: 'Gross Operating Profit',
      value: formatEur(kpis.gop, true),
      sub: `Op. Profit ${formatEur(kpis.operatingProfit, true)} · ${kpis.gopMarginPct.toFixed(1)}% GOP`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.gopPct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.gopPct) : '—',
      positive: (kpis.momDeltas?.gopPct ?? 0) >= 0,
    },
    {
      label: 'GOPPAR',
      value: formatEurExact(kpis.gopPar),
      sub: `Budget ${formatEurExact(kpis.budgetGopPar)}`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.gopParPct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.gopParPct) : '—',
      positive: (kpis.momDeltas?.gopParPct ?? 0) >= 0,
    },
    {
      label: 'RevPAR',
      value: formatEurExact(kpis.revPar),
      sub: `NRevPAR ${formatEurExact(kpis.nRevPar)}`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.revParPct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.revParPct) : '—',
      positive: (kpis.momDeltas?.revParPct ?? 0) >= 0,
    },
    {
      label: 'TRevPAR',
      value: formatEurExact(kpis.tRevPar),
      sub: `ADR ${formatEurExact(kpis.adr)}`,
      mom: kpis.momDeltas ? formatSignedPct(kpis.momDeltas.tRevParPct) : '—',
      yoy: kpis.yoyDeltas ? formatSignedPct(kpis.yoyDeltas.tRevParPct) : '—',
      positive: (kpis.momDeltas?.tRevParPct ?? 0) >= 0,
    },
    {
      label: 'Occupancy',
      value: `${kpis.occupancyPct.toFixed(1)}%`,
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
        <div className="bg-white border border-red-200 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-red-700">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Profitability Anomaly Detected</span>
              <span aria-hidden="true">·</span>
              <span>{formatPeriodLabel(kpis.period)}</span>
              <span aria-hidden="true">·</span>
              <span>{kpis.propertyName}</span>
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              Occupancy increased {formatSignedPct(kpis.momDeltas!.occupancyPts, ' pts')} MoM and revenue grew{' '}
              {formatSignedPct(kpis.momDeltas!.totalRevenuePct)}, yet GOPPAR declined{' '}
              {formatSignedPct(kpis.momDeltas!.gopParPct)}.
            </h2>
            <p className="text-sm text-slate-600">
              Operating costs, OTA distribution commissions (+{kpis.momDeltas!.distributionRatioPts.toFixed(1)} pts), and F&amp;B prime costs are eroding incremental volume. Run a multi-agent investigation to isolate root causes and quantify recovery actions.
            </p>
          </div>
          <button
            onClick={() =>
              onNavigateInvestigation(
                kpis.propertyId
                  ? `Why did ${kpis.propertyName}'s GOPPAR decline while occupancy increased, and what should I do?`
                  : 'Why did our profitability decline this month despite increasing occupancy, and what should I do?'
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Investigate Root Cause</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 6-Column Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
            <div className="text-xs font-medium text-slate-500">{card.label}</div>
            <div className="mt-2 text-2xl font-semibold text-slate-900 font-mono tabular-nums tracking-tight">
              {card.value}
            </div>
            <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums truncate" title={card.sub}>
              {card.sub}
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-mono tabular-nums">
              <span className={card.positive ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>
                MoM {card.mom}
              </span>
              <span className="text-slate-500">YoY {card.yoy}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Analytics Row: 12-Month Occupancy vs GOPPAR Divergence + Revenue by Department */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                13-Month Occupancy vs. GOPPAR Divergence
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {kpis.propertyName} · Synthetic USALI ledger · Tracks volume growth against per-room operating profit
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#1D4ED8] rounded-xs inline-block" />
                GOPPAR (€)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-slate-900 inline-block" />
                Occupancy (%)
              </span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `€${v}`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[55, 95]}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar yAxisId="left" dataKey="gopPar" name="GOPPAR (€)" fill="#1D4ED8" radius={[3, 3, 0, 0]} maxBarSize={26} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="occupancyPct"
                  name="Occupancy (%)"
                  stroke="#0F172A"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#0F172A' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Revenue &amp; Profit by Department</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {formatPeriodLabel(kpis.period)} · Operated departmental revenue vs. profit (€)
              </p>
            </div>
            <button
              onClick={() => onNavigateProfitability(kpis.propertyId)}
              className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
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
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatEur(v, true)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={76}
                  tick={{ fontSize: 11, fill: '#334155' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => formatEur(Number(value))}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#CBD5E1" radius={[0, 3, 3, 0]} barSize={12} />
                <Bar dataKey="profit" name="Dept Profit" fill="#0F172A" radius={[0, 3, 3, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Profitability by Property Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Profitability by Property</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any hotel row to isolate property-level metrics and departmental variances
            </p>
          </div>
          {kpis.propertyId && (
            <button
              onClick={() => onSelectProperty(null)}
              className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset to All 5 Properties
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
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
            <tbody className="divide-y divide-slate-100">
              {propertyComparison.map((row) => {
                const isSelected = kpis.propertyId === row.propertyId;
                return (
                  <tr
                    key={row.propertyId}
                    onClick={() => onSelectProperty(isSelected ? null : row.propertyId)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-5">
                      <div className="font-medium text-slate-900">{row.propertyName}</div>
                      <div className="text-xs text-slate-500">
                        {row.city} · {row.roomsAvailable} rooms
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {row.occupancyPct.toFixed(1)}%
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums ${
                        row.occMomPts >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {formatSignedPct(row.occMomPts, ' pts')}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatEurExact(row.revPar)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatEurExact(row.nRevPar)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatEurExact(row.gopPar)}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums font-medium ${
                        row.gopParMomPct < -5 ? 'text-red-700' : row.gopParMomPct < 0 ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {formatSignedPct(row.gopParMomPct)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {formatEur(row.gop)}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums ${
                        row.distributionRatioPct > 10 ? 'text-red-700 font-medium' : 'text-slate-700'
                      }`}
                    >
                      {row.distributionRatioPct.toFixed(1)}%
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums ${
                        row.fbMarginPct < 15 ? 'text-red-700 font-medium' : 'text-slate-700'
                      }`}
                    >
                      {row.fbMarginPct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-5 text-right text-xs font-medium">
                      {row.statusFlag === 'ALERT' && <span className="text-red-700">Critical Alert</span>}
                      {row.statusFlag === 'WATCH' && <span className="text-amber-700">Watch</span>}
                      {row.statusFlag === 'ON_TRACK' && <span className="text-emerald-700">On Track</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Split: Financial Alerts & Highest-Priority Opportunities */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Financial Alerts */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Financial Alerts</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Deterministic anomalies detected in {formatPeriodLabel(kpis.period)}
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">{alerts.length} active</span>
          </div>
          {alerts.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">
              No threshold anomalies detected for the selected property and reporting period.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {alerts.slice(0, 5).map((alert) => (
                <div key={alert.anomalyId} className="px-5 py-3.5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-medium ${
                          alert.severity === 'CRITICAL' ? 'text-red-700' : 'text-amber-700'
                        }`}
                      >
                        {alert.severity === 'CRITICAL' ? 'Critical' : 'High'}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-slate-600">{alert.propertyName}</span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="font-mono text-slate-500">{alert.evidenceRef}</span>
                    </div>
                    <div className="mt-1 text-sm font-medium text-slate-900">{alert.title}</div>
                    <div className="mt-0.5 text-xs text-slate-600 font-mono tabular-nums">{alert.deltaLabel}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-mono tabular-nums font-semibold text-red-700">
                      {formatEur(alert.estimatedGopImpactEur)}
                    </div>
                    <button
                      onClick={() =>
                        onNavigateInvestigation(
                          `Why did ${alert.propertyName} experience ${alert.title.toLowerCase()} in ${alert.period}, and what should we do?`
                        )
                      }
                      className="mt-1 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap"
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
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Highest-Priority Opportunities</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ranked by expected GOP recovery, confidence, and realization speed
              </p>
            </div>
            <button
              onClick={() => onNavigateOpportunities()}
              className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {topOpportunities.map((opp) => (
              <div
                key={opp.opportunityId}
                onClick={() => onNavigateOpportunities(opp.opportunityId)}
                className="px-5 py-3.5 hover:bg-slate-50 cursor-pointer flex items-start justify-between gap-4 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono text-slate-700">{opp.opportunityId}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.propertyName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.timeToRealizeDays}d</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        opp.status === 'APPROVED'
                          ? 'text-emerald-700 font-medium'
                          : opp.status === 'REJECTED'
                          ? 'text-slate-500'
                          : 'text-[#1D4ED8] font-medium'
                      }
                    >
                      {opp.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-slate-900 truncate">{opp.title}</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Confidence {opp.confidencePct}% · Effort {opp.implementationEffort} · Risk {opp.riskLevel}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-mono tabular-nums font-semibold text-emerald-700">
                    +{formatEur(opp.expectedMonthlyImpactEur)}/mo
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-500">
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
