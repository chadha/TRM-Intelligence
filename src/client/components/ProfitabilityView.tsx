import React from 'react';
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
  departmentDefinitions: DepartmentDefinition[];
  departmentFilter: string;
  onChangeDepartmentFilter: (deptId: string) => void;
  onSelectProperty: (propertyId: string | null) => void;
}

export const ProfitabilityView: React.FC<ProfitabilityViewProps> = ({
  data,
  loading,
  departmentDefinitions,
  departmentFilter,
  onChangeDepartmentFilter,
}) => {
  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-24 bg-white border border-slate-200 rounded-lg animate-pulse" />
        <div className="h-96 bg-white border border-slate-200 rounded-lg animate-pulse" />
      </div>
    );
  }

  const { kpis, departments, trend, channels, fbOutlets } = data;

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
      {/* Department Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Profitability Intelligence · {kpis.propertyName}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {formatPeriodLabel(kpis.period)} · USALI 12th Ed. departmental margins, cost structure, and budget variance
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          <button
            onClick={() => onChangeDepartmentFilter('ALL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              departmentFilter === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Departments
          </button>
          {departmentDefinitions.map((dept) => (
            <button
              key={dept.departmentId}
              onClick={() => onChangeDepartmentFilter(dept.departmentId)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                departmentFilter === dept.departmentId
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {dept.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* USALI Profit Hierarchy + Cost Ratio Trend */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">USALI Profit Waterfall &amp; Budget Variance</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Strict accounting separation across Revenue, Gross Profit, Departmental Profit, GOP, Operating Profit, and Cash Flow
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="text-left py-2.5 px-5">Financial Tier</th>
                  <th className="text-right py-2.5 px-3">Actual (€)</th>
                  <th className="text-right py-2.5 px-3">% Rev</th>
                  <th className="text-right py-2.5 px-5">vs. Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usaliTiers.map((row) => (
                  <tr key={row.tier} className={row.tier.includes('(GOP)') ? 'bg-slate-50/60 font-medium' : ''}>
                    <td className="py-3 px-5">
                      <div className="text-slate-900">{row.tier}</div>
                      <div className="text-xs text-slate-500">{row.note}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {formatEur(row.amount)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">
                      {row.pctOfRev.toFixed(1)}%
                    </td>
                    <td
                      className={`py-3 px-5 text-right font-mono tabular-nums ${
                        row.variance === null
                          ? 'text-slate-400'
                          : row.variance >= 0
                          ? 'text-emerald-700'
                          : 'text-red-700 font-medium'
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
        </div>

        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">Cost &amp; Margin Ratio Trends (13 Months)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              GOP Margin % vs. Labour Cost Ratio % vs. Room Distribution Ratio %
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  formatter={(v: unknown) => `${Number(v).toFixed(1)}%`}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Line type="monotone" dataKey="gopMarginPct" name="GOP Margin %" stroke="#1D4ED8" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="labourRatioPct" name="Labour Ratio %" stroke="#0F172A" strokeWidth={2} dot={false} />
                <Line
                  type="monotone"
                  dataKey="distributionRatioPct"
                  name="Distribution Ratio %"
                  stroke="#DC2626"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Department-Level P&L Performance Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">Departmental Financial Performance &amp; Labour Productivity</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Revenue contribution, COGS, labour cost ratios, agency/overtime hours, and budget profit variance
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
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
            <tbody className="divide-y divide-slate-100">
              {departments.map((d) => (
                <tr key={d.departmentId} className="hover:bg-slate-50">
                  <td className="py-3 px-5 font-medium text-slate-900">{d.departmentName}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">{formatEur(d.revenue)}</td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">
                    {d.revenueContributionPct.toFixed(1)}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">
                    {formatEur(d.costOfSales)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                    {d.labourRatioPct.toFixed(1)}%
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                      d.agencyTempHours > 250 ? 'text-red-700 font-medium' : 'text-slate-600'
                    }`}
                  >
                    {d.agencyTempHours} / {d.overtimeHours}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-slate-900">
                    {formatEur(d.departmentalProfit)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                    {d.departmentalMarginPct.toFixed(1)}%
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono tabular-nums ${
                      d.momMarginDeltaPts <= -4 ? 'text-red-700 font-medium' : d.momMarginDeltaPts >= 0 ? 'text-emerald-700' : 'text-slate-600'
                    }`}
                  >
                    {formatSignedPct(d.momMarginDeltaPts, ' pts')}
                  </td>
                  <td
                    className={`py-3 px-5 text-right font-mono tabular-nums ${
                      d.profitVsBudgetEur < -10000 ? 'text-red-700 font-medium' : d.profitVsBudgetEur >= 0 ? 'text-emerald-700' : 'text-amber-700'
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
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">Distribution Channel &amp; Commission Analysis</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Gross vs. Net Room Revenue and commission cost delta by booking channel
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="text-left py-2.5 px-5">Channel</th>
                  <th className="text-right py-2.5 px-3">Share</th>
                  <th className="text-right py-2.5 px-3">Gross Rev</th>
                  <th className="text-right py-2.5 px-3">Comm %</th>
                  <th className="text-right py-2.5 px-5">Comm (€)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {channels.map((c) => (
                  <tr key={c.channel}>
                    <td className="py-2.5 px-5 font-medium text-slate-900">{c.channel}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {c.sharePct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatEur(c.grossRoomRevenue)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums ${
                        c.effectiveCommissionPct > 18 ? 'text-red-700 font-medium' : 'text-slate-700'
                      }`}
                    >
                      {c.effectiveCommissionPct.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums text-slate-900">
                      {formatEur(c.commissionCost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">F&amp;B Outlet COGS, Waste &amp; Supplier Index</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              POS outlet unit economics (Policy guardrails: COGS &lt;29.5%, Kitchen Waste &lt;3.0%)
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="text-left py-2.5 px-5">Outlet</th>
                  <th className="text-right py-2.5 px-3">Covers</th>
                  <th className="text-right py-2.5 px-3">Avg Check</th>
                  <th className="text-right py-2.5 px-3">COGS %</th>
                  <th className="text-right py-2.5 px-5">Waste %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fbOutlets.map((o) => (
                  <tr key={o.outlet}>
                    <td className="py-2.5 px-5 font-medium text-slate-900">{o.outlet}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {o.covers.toLocaleString('en-US')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatEurExact(o.averageCheck)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums ${
                        o.cogsPct > 32 ? 'text-red-700 font-medium' : 'text-slate-700'
                      }`}
                    >
                      {o.cogsPct.toFixed(1)}%
                    </td>
                    <td
                      className={`py-2.5 px-5 text-right font-mono tabular-nums ${
                        o.wastePct > 3.5 ? 'text-red-700 font-medium' : 'text-slate-700'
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
